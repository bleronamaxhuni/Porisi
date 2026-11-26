<?php

namespace App\AI;

use App\AI\Prompts\BusinessAssistantPrompt;
use App\AI\Tools\BusinessInsights;
use App\AI\Tools\CheckStock;
use App\AI\Tools\CreateCustomer;
use App\AI\Tools\CreateOrder;
use App\AI\Tools\LowStockProducts;
use App\AI\Tools\SearchCustomers;
use App\AI\Tools\SearchOrders;
use App\AI\Tools\SearchProducts;
use App\Models\Conversation;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class Agent
{
    public function reply(
        Tenant $tenant,
        Conversation $conversation,
        string $message,
    ): string {
        if ($conversation->tenant_id !== $tenant->id) {
            throw new RuntimeException('Conversation does not belong to this tenant.');
        }

        $conversation->messages()->create([
            'role' => 'user',
            'content' => $message,
        ]);

        $conversation->update([
            'last_message_at' => now(),
        ]);

        $input = $conversation->messages()
            ->orderBy('id')
            ->get(['role', 'content'])
            ->map(fn ($message) => [
                'role' => $message->role,
                'content' => $message->content,
            ])
            ->all();

        $previousResponseId = null;

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $payload = [
                'model' => config('services.openai.model'),
                'instructions' => BusinessAssistantPrompt::instructions(),
                'input' => $input,
                'tools' => $this->tools(),
                'tool_choice' => 'auto',
                'parallel_tool_calls' => false,
            ];

            if ($previousResponseId !== null) {
                $payload['previous_response_id'] = $previousResponseId;
            }

            $response = Http::withToken(config('services.openai.api_key'))
                ->timeout(30)
                ->post('https://api.openai.com/v1/responses', $payload);

            $response->throw();

            $output = $response->json('output');

            if (! is_array($output)) {
                throw new RuntimeException('Invalid OpenAI response.');
            }

            $toolCalls = array_values(array_filter(
                $output,
                fn ($item) => is_array($item)
                    && ($item['type'] ?? null) === 'function_call',
            ));

            if ($toolCalls === []) {
                $reply = $this->extractText($output);

                $conversation->messages()->create([
                    'role' => 'assistant',
                    'content' => $reply,
                ]);

                $conversation->update([
                    'last_message_at' => now(),
                ]);

                return $reply;
            }

            $toolOutputs = [];

            foreach ($toolCalls as $toolCall) {
                $arguments = json_decode(
                    $toolCall['arguments'],
                    true,
                    512,
                    JSON_THROW_ON_ERROR,
                );

                $result = $this->executeTool(
                    $tenant,
                    $toolCall['name'],
                    $arguments,
                );

                $toolOutputs[] = [
                    'type' => 'function_call_output',
                    'call_id' => $toolCall['call_id'],
                    'output' => json_encode($result, JSON_THROW_ON_ERROR),
                ];
            }

            $previousResponseId = $response->json('id');

            if (! is_string($previousResponseId)) {
                throw new RuntimeException('Invalid OpenAI response ID.');
            }

            $input = $toolOutputs;
        }

        throw new RuntimeException('Maximum tool call attempts exceeded.');
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function tools(): array
    {
        return [
            [
                'type' => 'function',
                'name' => 'search_products',
                'description' => 'Search the current tenant products. If the user asks to show or list their products without specifying a name or category, call this function with an empty search string to retrieve all products. Never ask the user for product names when they request all products.',
                'strict' => true,
                'parameters' => [
                    'type' => 'object',
                    'properties' => [
                        'search' => [
                            'type' => 'string',
                            'description' => 'The product name or search term.',
                        ],
                    ],
                    'required' => ['search'],
                    'additionalProperties' => false,
                ],
            ],
            [
                'type' => 'function',
                'name' => 'check_stock',
                'description' => 'Check the current stock of a product.',
                'strict' => true,
                'parameters' => [
                    'type' => 'object',
                    'properties' => [
                        'product_id' => [
                            'type' => 'integer',
                            'description' => 'The product ID.',
                        ],
                    ],
                    'required' => ['product_id'],
                    'additionalProperties' => false,
                ],
            ],
            [
                'type' => 'function',
                'name' => 'create_order',
                'description' => 'Create an order after the customer has explicitly confirmed it.',
                'strict' => true,
                'parameters' => [
                    'type' => 'object',
                    'properties' => [
                        'customer_id' => [
                            'type' => 'integer',
                            'description' => 'The customer ID.',
                        ],
                        'items' => [
                            'type' => 'array',
                            'items' => [
                                'type' => 'object',
                                'properties' => [
                                    'product_id' => [
                                        'type' => 'integer',
                                    ],
                                    'quantity' => [
                                        'type' => 'integer',
                                    ],
                                ],
                                'required' => ['product_id', 'quantity'],
                                'additionalProperties' => false,
                            ],
                        ],
                        'delivery_fee' => [
                            'type' => 'number',
                        ],
                        'notes' => [
                            'type' => ['string', 'null'],
                        ],
                    ],
                    'required' => [
                        'customer_id',
                        'items',
                        'delivery_fee',
                        'notes',
                    ],
                    'additionalProperties' => false,
                ],
            ],
            [
                'type' => 'function',
                'name' => 'create_customer',
                'description' => 'Register a new customer using the information provided by the customer.',
                'strict' => true,
                'parameters' => [
                    'type' => 'object',
                    'properties' => [
                        'name' => [
                            'type' => 'string',
                        ],
                        'phone' => [
                            'type' => ['string', 'null'],
                        ],
                        'address' => [
                            'type' => ['string', 'null'],
                        ],
                        'notes' => [
                            'type' => ['string', 'null'],
                        ],
                    ],
                    'required' => ['name', 'phone', 'address', 'notes'],
                    'additionalProperties' => false,
                ],
            ],
            [
                'type' => 'function',
                'name' => 'search_orders',
                'description' => 'Retrieve the latest orders belonging to the current business, including their status, total, customer name, and creation date.',
                'parameters' => [
                    'type' => 'object',
                    'properties' => (object) [],
                    'required' => [],
                    'additionalProperties' => false,
                ],
                'strict' => true,
            ],
            [
                'type' => 'function',
                'name' => 'search_customers',
                'description' => 'Retrieve the latest customers belonging to the current business, including their name, email, phone number, and registration date.',
                'parameters' => [
                    'type' => 'object',
                    'properties' => (object) [],
                    'required' => [],
                    'additionalProperties' => false,
                ],
                'strict' => true,
            ],
            [
                'type' => 'function',
                'name' => 'get_business_insights',
                'description' => 'Get business statistics for all time, today, this week, this month, or last month.',
                'parameters' => [
                    'type' => 'object',
                    'properties' => [
                        'period' => [
                            'type' => ['string', 'null'],
                            'enum' => ['today', 'this_week', 'this_month', 'last_month', null],
                            'description' => 'The time period for the statistics. Use null for all time.',
                        ],
                    ],
                    'required' => ['period'],
                    'additionalProperties' => false,
                ],
                'strict' => true,
            ],
            [
                'type' => 'function',
                'name' => 'search_low_stock_products',
                'description' => 'Find products belonging to the current business that have 5 or fewer units in stock.',
                'parameters' => [
                    'type' => 'object',
                    'properties' => (object) [],
                    'required' => [],
                    'additionalProperties' => false,
                ],
                'strict' => true,
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $arguments
     * @return array<mixed>
     */
    private function executeTool(
        Tenant $tenant,
        string $name,
        array $arguments,
    ): array {
        try {
            return match ($name) {
                'search_products' => app(SearchProducts::class)->execute(
                    $tenant,
                    $arguments['search'],
                ),
                'search_orders' => app(SearchOrders::class)->execute($tenant),
                'search_customers' => app(SearchCustomers::class)->execute($tenant),
                'get_business_insights' => app(BusinessInsights::class)->execute(
                    $tenant,
                    $arguments['period'] ?? null,
                ),
                'search_low_stock_products' => app(LowStockProducts::class)->execute($tenant),
                'check_stock' => app(CheckStock::class)->execute(
                    $tenant,
                    $arguments['product_id'],
                ),

                'create_order' => app(CreateOrder::class)->execute(
                    $tenant,
                    $arguments['customer_id'],
                    $arguments['items'],
                    (float) $arguments['delivery_fee'],
                    $arguments['notes'],
                ),
                'create_customer' => app(CreateCustomer::class)->execute(
                    $tenant,
                    $arguments['name'],
                    $arguments['phone'],
                    $arguments['address'],
                    $arguments['notes'],
                ),

                default => throw new RuntimeException('Unknown tool.'),
            };
        } catch (ValidationException $exception) {
            return ['error' => $exception->errors()];
        } catch (ModelNotFoundException) {
            return ['error' => 'The requested record was not found.'];
        } catch (Throwable $exception) {
            report($exception);

            return ['error' => 'The operation could not be completed.'];
        }
    }

    /**
     * @param  array<mixed>  $output
     */
    private function extractText(array $output): string
    {
        foreach ($output as $item) {
            if (! is_array($item) || ($item['type'] ?? null) !== 'message') {
                continue;
            }

            foreach ($item['content'] ?? [] as $part) {
                if (
                    is_array($part) &&
                    ($part['type'] ?? null) === 'output_text' &&
                    is_string($part['text'] ?? null)
                ) {
                    return $part['text'];
                }
            }
        }

        throw new RuntimeException('No text response received from OpenAI.');
    }
}
