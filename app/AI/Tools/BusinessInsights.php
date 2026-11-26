<?php

namespace App\AI\Tools;

use App\Models\Tenant;

class BusinessInsights
{
    /**
     * @return array{
     *     total_orders: int,
     *     total_order_value: float,
     *     total_customers: int,
     *     orders_by_status: array<string, int>
     * }
     */
    public function execute(Tenant $tenant): array
    {
        return [
            'total_orders' => $tenant->orders()->count(),

            'total_order_value' => (float) $tenant->orders()->sum('total'),

            'total_customers' => $tenant->customers()->count(),

            'orders_by_status' => $tenant->orders()
                ->selectRaw('status, COUNT(*) as count')
                ->groupBy('status')
                ->toBase()
                ->pluck('count', 'status')
                ->map(fn ($count) => (int) $count)
                ->all(),
        ];
    }
}
