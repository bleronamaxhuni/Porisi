<?php

namespace App\AI\Tools;

use App\Models\Tenant;

class SearchOrders
{
    /**
     * @return array<int, array{
     *     id: int,
     *     status: string,
     *     total: float,
     *     customer: string|null,
     *     created_at: string
     * }>
     */
    public function execute(Tenant $tenant): array
    {
        return $tenant->orders()
            ->with('customer')
            ->latest()
            ->limit(20)
            ->get()
            ->map(fn ($order) => [
                'id' => $order->id,
                'status' => $order->status,
                'total' => (float) $order->total,
                'customer' => $order->customer?->name,
                'created_at' => $order->created_at->toDateTimeString(),
            ])
            ->all();
    }
}
