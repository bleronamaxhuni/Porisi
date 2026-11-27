<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DemoDataSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->ensureSafeEnvironment();

        DB::transaction(function (): void {
            $users = User::query()->get();

            if ($users->isEmpty()) {
                $users = new Collection([
                    User::factory()->create([
                        'name' => 'Demo Operator',
                        'email' => 'demo@example.test',
                    ]),
                ]);
            }

            $this->clearBusinessData();

            $tenant = Tenant::query()->create([
                'name' => 'Northstar Goods',
                'slug' => 'northstar-goods',
            ]);

            foreach ($users as $index => $user) {
                $tenant->users()->attach($user, [
                    'role' => $index === 0 ? 'owner' : 'staff',
                ]);
            }

            $products = $this->seedProducts($tenant);
            $customers = $this->seedCustomers($tenant);

            $this->seedOrders($tenant, $customers, $products);
            $this->seedConversations($tenant, $customers);
        });
    }

    private function ensureSafeEnvironment(): void
    {
        if (app()->environment('testing')) {
            return;
        }

        $connection = DB::connection();
        $host = $connection->getConfig('host');
        $isLocalPostgres = $connection->getDriverName() === 'pgsql'
            && is_string($host)
            && in_array($host, ['127.0.0.1', 'localhost', '::1'], true);

        if (! app()->environment('local') || ! $isLocalPostgres) {
            throw new RuntimeException(
                'Demo data can only reset a local PostgreSQL database or run in tests.',
            );
        }
    }

    private function clearBusinessData(): void
    {
        foreach ([
            'messages',
            'conversations',
            'order_items',
            'orders',
            'customers',
            'products',
            'tenant_user',
            'tenants',
        ] as $table) {
            DB::table($table)->delete();
        }
    }

    /**
     * @return array<string, Product>
     */
    private function seedProducts(Tenant $tenant): array
    {
        $catalog = [
            'vase' => [
                'name' => 'Sculpted Ceramic Vase',
                'description' => 'Hand-finished stoneware in a warm sand glaze.',
                'price' => 48.00,
                'stock' => 3,
            ],
            'runner' => [
                'name' => 'Linen Table Runner',
                'description' => 'Soft, naturally textured European linen.',
                'price' => 34.50,
                'stock' => 18,
            ],
            'candle' => [
                'name' => 'Hand-poured Soy Candle',
                'description' => 'A calm cedar and bergamot blend, 40-hour burn.',
                'price' => 22.00,
                'stock' => 4,
            ],
            'board' => [
                'name' => 'Walnut Serving Board',
                'description' => 'Solid walnut with a food-safe natural finish.',
                'price' => 68.00,
                'stock' => 7,
            ],
            'lamp' => [
                'name' => 'Minimalist Desk Lamp',
                'description' => 'A compact brass lamp with warm LED light.',
                'price' => 119.00,
                'stock' => 2,
            ],
            'throw' => [
                'name' => 'Merino Throw Blanket',
                'description' => 'Lightweight merino wool in a soft oat tone.',
                'price' => 145.00,
                'stock' => 12,
            ],
            'mugs' => [
                'name' => 'Stoneware Mug Set',
                'description' => 'Two hand-glazed mugs with comfortable handles.',
                'price' => 42.00,
                'stock' => 5,
            ],
            'bookends' => [
                'name' => 'Brass Bookends',
                'description' => 'A sculptural pair with a brushed brass finish.',
                'price' => 76.00,
                'stock' => 26,
            ],
        ];

        $products = [];

        foreach ($catalog as $key => $attributes) {
            $products[$key] = $tenant->products()->create($attributes);
        }

        return $products;
    }

    /**
     * @return array<int, int>
     */
    private function seedCustomers(Tenant $tenant): array
    {
        $records = [
            ['name' => 'Amelia Hart', 'email' => 'amelia.hart@example.test', 'phone' => '+1 415 555 0134', 'address' => 'San Francisco, CA'],
            ['name' => 'Noah Bennett', 'email' => 'noah.bennett@example.test', 'phone' => '+1 212 555 0172', 'address' => 'Brooklyn, NY'],
            ['name' => 'Sofia Chen', 'email' => 'sofia.chen@example.test', 'phone' => '+1 312 555 0191', 'address' => 'Chicago, IL'],
            ['name' => 'Oliver James', 'email' => 'oliver.james@example.test', 'phone' => '+1 206 555 0146', 'address' => 'Seattle, WA'],
            ['name' => 'Maya Patel', 'email' => 'maya.patel@example.test', 'phone' => '+1 512 555 0187', 'address' => 'Austin, TX'],
            ['name' => 'Ethan Brooks', 'email' => 'ethan.brooks@example.test', 'phone' => '+1 617 555 0128', 'address' => 'Boston, MA'],
            ['name' => 'Isla Morgan', 'email' => 'isla.morgan@example.test', 'phone' => '+1 303 555 0165', 'address' => 'Denver, CO'],
        ];

        $customers = [];

        foreach ($records as $record) {
            $customer = $tenant->customers()->create($record);
            $customers[] = $customer->id;
        }

        return $customers;
    }

    /**
     * @param  array<int, int>  $customers
     * @param  array<string, Product>  $products
     */
    private function seedOrders(Tenant $tenant, array $customers, array $products): void
    {
        $orders = [
            ['customer' => 0, 'status' => 'delivered', 'months_ago' => 5, 'day' => 3, 'items' => [['vase', 1], ['candle', 2]], 'delivery_fee' => 5.00],
            ['customer' => 1, 'status' => 'delivered', 'months_ago' => 5, 'day' => 12, 'items' => [['runner', 1], ['mugs', 1]], 'delivery_fee' => 4.50],
            ['customer' => 2, 'status' => 'cancelled', 'months_ago' => 4, 'day' => 8, 'items' => [['lamp', 1]], 'delivery_fee' => 0.00],
            ['customer' => 3, 'status' => 'delivered', 'months_ago' => 4, 'day' => 20, 'items' => [['board', 1], ['bookends', 1]], 'delivery_fee' => 6.00],
            ['customer' => 4, 'status' => 'shipped', 'months_ago' => 3, 'day' => 6, 'items' => [['throw', 1]], 'delivery_fee' => 0.00],
            ['customer' => 5, 'status' => 'delivered', 'months_ago' => 3, 'day' => 19, 'items' => [['candle', 2], ['runner', 1]], 'delivery_fee' => 5.00],
            ['customer' => 6, 'status' => 'processing', 'months_ago' => 2, 'day' => 10, 'items' => [['mugs', 2], ['vase', 1]], 'delivery_fee' => 6.00],
            ['customer' => 0, 'status' => 'delivered', 'months_ago' => 2, 'day' => 22, 'items' => [['bookends', 1]], 'delivery_fee' => 5.00],
            ['customer' => 2, 'status' => 'shipped', 'months_ago' => 1, 'day' => 4, 'items' => [['lamp', 1], ['candle', 1]], 'delivery_fee' => 0.00],
            ['customer' => 3, 'status' => 'pending', 'months_ago' => 1, 'day' => 18, 'items' => [['board', 1], ['runner', 1]], 'delivery_fee' => 5.00],
            ['customer' => 5, 'status' => 'processing', 'months_ago' => 0, 'day' => 2, 'items' => [['throw', 1], ['mugs', 1]], 'delivery_fee' => 0.00],
            ['customer' => 6, 'status' => 'pending', 'months_ago' => 0, 'day' => 5, 'items' => [['vase', 1], ['candle', 1]], 'delivery_fee' => 5.00],
        ];

        foreach ($orders as $index => $record) {
            $subtotal = 0;
            $lineItems = [];

            foreach ($record['items'] as [$productKey, $quantity]) {
                $product = $products[$productKey];
                $lineSubtotal = round((float) $product->price * $quantity, 2);
                $subtotal += $lineSubtotal;
                $lineItems[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'subtotal' => $lineSubtotal,
                ];
            }

            $createdAt = now()
                ->startOfMonth()
                ->subMonths($record['months_ago'])
                ->addDays($record['day'])
                ->setTime(10 + ($index % 8), 15);

            $order = $tenant->orders()->create([
                'customer_id' => $customers[$record['customer']],
                'order_number' => sprintf('NS-%04d', $index + 1001),
                'status' => $record['status'],
                'subtotal' => $subtotal,
                'delivery_fee' => $record['delivery_fee'],
                'total' => round($subtotal + $record['delivery_fee'], 2),
                'notes' => $index % 4 === 0 ? 'Demo order for the Northstar Goods storefront.' : null,
            ]);

            DB::table('orders')->where('id', $order->id)->update([
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            foreach ($lineItems as $lineItem) {
                $order->items()->create([
                    'product_id' => $lineItem['product']->id,
                    'quantity' => $lineItem['quantity'],
                    'unit_price' => $lineItem['product']->price,
                    'subtotal' => $lineItem['subtotal'],
                ]);
            }
        }
    }

    /**
     * @param  array<int, int>  $customers
     */
    private function seedConversations(Tenant $tenant, array $customers): void
    {
        $records = [
            [
                'customer' => 0,
                'channel' => 'web',
                'status' => 'open',
                'subject' => 'Product availability',
                'days_ago' => 0,
                'messages' => [
                    ['role' => 'user', 'content' => 'Hi! Will the sculpted ceramic vase be back in stock soon?'],
                    ['role' => 'assistant', 'content' => 'Thanks for checking in! We have a small restock expected next week. I can let you know as soon as it arrives.'],
                ],
            ],
            [
                'customer' => 1,
                'channel' => 'email',
                'status' => 'open',
                'subject' => 'Order delivery update',
                'days_ago' => 1,
                'messages' => [
                    ['role' => 'user', 'content' => 'Could you share an update on my recent order?'],
                    ['role' => 'assistant', 'content' => 'Your order is on its way. The latest estimate is delivery within two business days.'],
                ],
            ],
            [
                'customer' => 2,
                'channel' => 'web',
                'status' => 'pending',
                'subject' => 'Gift wrapping request',
                'days_ago' => 2,
                'messages' => [
                    ['role' => 'user', 'content' => 'Is gift wrapping available for the desk lamp?'],
                    ['role' => 'assistant', 'content' => 'Absolutely. I can add complimentary gift wrapping to your order. What note would you like included?'],
                    ['role' => 'user', 'content' => 'Please add “Happy new home!”'],
                ],
            ],
            [
                'customer' => 3,
                'channel' => 'whatsapp',
                'status' => 'resolved',
                'subject' => 'Care instructions',
                'days_ago' => 4,
                'messages' => [
                    ['role' => 'user', 'content' => 'How should I care for the walnut serving board?'],
                    ['role' => 'assistant', 'content' => 'Hand wash with mild soap, dry promptly, and occasionally condition it with food-safe mineral oil. Avoid soaking or putting it in the dishwasher.'],
                ],
            ],
            [
                'customer' => 4,
                'channel' => 'email',
                'status' => 'open',
                'subject' => 'Return and exchange',
                'days_ago' => 6,
                'messages' => [
                    ['role' => 'user', 'content' => 'I ordered the wrong color throw. Can I exchange it?'],
                    ['role' => 'assistant', 'content' => 'Yes, unworn items can be exchanged within 30 days. I can help start the exchange whenever you are ready.'],
                ],
            ],
            [
                'customer' => 5,
                'channel' => 'web',
                'status' => 'resolved',
                'subject' => 'Candle ingredients',
                'days_ago' => 8,
                'messages' => [
                    ['role' => 'user', 'content' => 'Are your candles made with paraffin wax?'],
                    ['role' => 'assistant', 'content' => 'No, our candles use a plant-based soy wax blend and cotton wicks. They are hand-poured in small batches.'],
                ],
            ],
            [
                'customer' => 6,
                'channel' => 'whatsapp',
                'status' => 'pending',
                'subject' => 'Bulk order question',
                'days_ago' => 10,
                'messages' => [
                    ['role' => 'user', 'content' => 'I am interested in ordering 20 mug sets for an event. Do you offer a bulk discount?'],
                    ['role' => 'assistant', 'content' => 'We would be happy to help with that. I can have our team confirm availability and a bulk price for your event.'],
                ],
            ],
        ];

        foreach ($records as $record) {
            $lastMessageAt = now()->subDays($record['days_ago'])->setTime(11, 30);
            $conversation = $tenant->conversations()->create([
                'customer_id' => $customers[$record['customer']],
                'channel' => $record['channel'],
                'status' => $record['status'],
                'subject' => $record['subject'],
                'last_message_at' => $lastMessageAt,
            ]);

            foreach ($record['messages'] as $index => $message) {
                $createdAt = $lastMessageAt
                    ->copy()
                    ->subMinutes((count($record['messages']) - $index - 1) * 4);
                $savedMessage = $conversation->messages()->create($message);

                DB::table('messages')->where('id', $savedMessage->id)->update([
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]);
            }

            DB::table('conversations')->where('id', $conversation->id)->update([
                'created_at' => $lastMessageAt,
                'updated_at' => $lastMessageAt,
            ]);
        }
    }
}
