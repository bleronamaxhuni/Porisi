<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOrderRequest;
use App\Http\Requests\UpdateOrderRequest;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        return inertia('orders/index', [
            'orders' => $tenant->orders()
                ->with(['customer', 'items.product'])
                ->latest()
                ->paginate(10),

            'customers' => $tenant->customers()
                ->select('id', 'name')
                ->orderBy('name')
                ->get(),

            'products' => $tenant->products()
                ->select('id', 'name', 'price', 'stock')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function store(StoreOrderRequest $request): RedirectResponse
    {
        $tenant = $request->user()->tenants()->firstOrFail();
        $data = $request->validated();

        DB::transaction(function () use ($tenant, $data) {

            $customer = $tenant->customers()
                ->whereKey($data['customer_id'])
                ->firstOrFail();

            /** @var array<int, array{product_id: int, quantity: int}> */
            $itemsData = $data['items'];

            $items = collect($itemsData);

            $productIds = $items->pluck('product_id')
                ->unique()
                ->sort()
                ->values();

            $products = $tenant->products()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($products->count() !== $productIds->count()) {
                throw ValidationException::withMessages([
                    'items' => 'One or more selected products are invalid.',
                ]);
            }

            $subtotal = 0;

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    throw ValidationException::withMessages([
                        'items' => "Insufficient stock for {$product->name}.",
                    ]);
                }

                $itemSubtotal = round(
                    (float) $product->price * $item['quantity'],
                    2
                );

                $subtotal += $itemSubtotal;
            }

            $deliveryFee = $data['delivery_fee'] ?? 0;

            $order = $tenant->orders()->create([
                'customer_id' => $customer->id,
                'order_number' => 'ORD-'.Str::upper((string) Str::ulid()),
                'status' => $data['status'] ?? 'pending',
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'total' => round($subtotal + $deliveryFee, 2),
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);

                $itemSubtotal = round(
                    (float) $product->price * $item['quantity'],
                    2
                );

                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => $product->price,
                    'subtotal' => $itemSubtotal,
                ]);

                if ($order->status !== 'cancelled') {
                    $product->decrement('stock', $item['quantity']);
                }
            }
        });

        return to_route('orders.index');
    }

    public function update(
        UpdateOrderRequest $request,
        Order $order
    ): RedirectResponse {
        $tenant = $request->user()->tenants()->firstOrFail();
        $data = $request->validated();

        DB::transaction(function () use ($tenant, $order, $data) {
            $order = $tenant->orders()
                ->with('items')
                ->lockForUpdate()
                ->findOrFail($order->id);

            $newStatus = $data['status'] ?? $order->status;

            $wasCancelled = $order->status === 'cancelled';
            $willBeCancelled = $newStatus === 'cancelled';

            $customer = $tenant->customers()
                ->whereKey($data['customer_id'])
                ->firstOrFail();

            $oldQuantities = $order->items
                ->groupBy('product_id')
                ->map(fn ($items) => $items->sum('quantity'));

            /** @var array<int, array{product_id: int, quantity: int}> $itemsData */
            $itemsData = $data['items'];

            $items = collect($itemsData);

            $newQuantities = $items
                ->groupBy('product_id')
                ->map(fn ($items) => $items->sum('quantity'));

            $productIds = $oldQuantities->keys()
                ->merge($newQuantities->keys())
                ->unique()
                ->sort()
                ->values();

            $products = $tenant->products()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($products->count() !== $productIds->count()) {
                throw ValidationException::withMessages([
                    'items' => 'One or more selected products are invalid.',
                ]);
            }

            foreach ($productIds as $productId) {
                $product = $products->get($productId);

                $oldQuantity = $oldQuantities->get($productId, 0);
                $newQuantity = $newQuantities->get($productId, 0);

                $availableStock = $product->stock
                    + ($wasCancelled ? 0 : $oldQuantity);

                $requiredStock = $willBeCancelled ? 0 : $newQuantity;

                if ($availableStock < $requiredStock) {
                    throw ValidationException::withMessages([
                        'items' => "Insufficient stock for {$product->name}.",
                    ]);
                }

                $product->update([
                    'stock' => $availableStock - $requiredStock,
                ]);
            }

            $subtotal = 0;

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);

                $subtotal += round(
                    (float) $product->price * $item['quantity'],
                    2
                );
            }

            $deliveryFee = $data['delivery_fee'] ?? 0;

            $order->update([
                'customer_id' => $customer->id,
                'status' => $newStatus,
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'total' => round($subtotal + $deliveryFee, 2),
                'notes' => $data['notes'] ?? null,
            ]);

            $order->items()->delete();

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);

                $itemSubtotal = round(
                    (float) $product->price * $item['quantity'],
                    2
                );

                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => $product->price,
                    'subtotal' => $itemSubtotal,
                ]);
            }
        });

        return to_route('orders.index');
    }

    public function destroy(
        Request $request,
        Order $order
    ): RedirectResponse {
        $tenant = $request->user()->tenants()->firstOrFail();

        DB::transaction(function () use ($tenant, $order) {
            $order = $tenant->orders()
                ->with('items')
                ->lockForUpdate()
                ->findOrFail($order->id);

            $productIds = $order->items
                ->pluck('product_id')
                ->unique()
                ->sort()
                ->values();

            $products = $tenant->products()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($order->status !== 'cancelled') {
                foreach ($order->items as $item) {
                    $product = $products->get($item->product_id);

                    if ($product) {
                        $product->increment('stock', $item->quantity);
                    }
                }
            }

            $order->delete();
        });

        return to_route('orders.index');
    }
}
