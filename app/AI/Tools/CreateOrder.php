<?php

namespace App\AI\Tools;

use App\Models\Tenant;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CreateOrder
{
    /**
     * @param  list<array{product_id: int, quantity: int}>  $items
     * @return array{
     *     order_id: int,
     *     order_number: string,
     *     customer: string,
     *     subtotal: float,
     *     delivery_fee: float,
     *     total: float,
     *     status: string,
     *     items: list<array{
     *         product_id: int,
     *         quantity: int,
     *         unit_price: float,
     *         subtotal: float
     *     }>
     * }
     */
    public function execute(
        Tenant $tenant,
        int $customerId,
        array $items,
        float $deliveryFee = 0,
        ?string $notes = null,
    ): array {
        return DB::transaction(function () use (
            $tenant,
            $customerId,
            $items,
            $deliveryFee,
            $notes,
        ) {
            $customer = $tenant->customers()->findOrFail($customerId);

            if ($items === []) {
                throw ValidationException::withMessages([
                    'items' => 'An order must contain at least one product.',
                ]);
            }

            if ($deliveryFee < 0) {
                throw ValidationException::withMessages([
                    'delivery_fee' => 'Delivery fee cannot be negative.',
                ]);
            }

            $products = collect($items)
                ->groupBy('product_id')
                ->map(fn ($productItems) => $productItems->sum('quantity'));

            $subtotal = 0;
            $orderItems = [];

            foreach ($products as $productId => $quantity) {
                if (! is_int($quantity) || $quantity < 1) {
                    throw ValidationException::withMessages([
                        'items' => 'Product quantities must be positive integers.',
                    ]);
                }

                $product = $tenant->products()
                    ->lockForUpdate()
                    ->findOrFail($productId);

                if ($product->stock < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => "Insufficient stock for {$product->name}.",
                    ]);
                }

                $unitPrice = (float) $product->price;
                $itemSubtotal = $unitPrice * $quantity;

                $subtotal += $itemSubtotal;

                $orderItems[] = [
                    'product_id' => $product->id,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'subtotal' => $itemSubtotal,
                ];

                $product->decrement('stock', $quantity);
            }

            $order = $tenant->orders()->create([
                'customer_id' => $customer->id,
                'order_number' => 'ORD-'.Str::ulid(),
                'status' => 'pending',
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'total' => $subtotal + $deliveryFee,
                'notes' => $notes,
            ]);

            $order->items()->createMany($orderItems);

            return [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'customer' => $customer->name,
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'total' => $subtotal + $deliveryFee,
                'status' => $order->status,
                'items' => $orderItems,
            ];
        });
    }
}
