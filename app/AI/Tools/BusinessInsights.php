<?php

namespace App\AI\Tools;

use App\Models\Tenant;
use Carbon\Carbon;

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
    public function execute(Tenant $tenant, ?string $period = null): array
    {
        $orders = $tenant->orders();

        if ($period !== null) {
            $startDate = match ($period) {
                'today' => Carbon::today(),
                'this_week' => Carbon::now()->startOfWeek(),
                'this_month' => Carbon::now()->startOfMonth(),
                'last_month' => Carbon::now()->subMonth()->startOfMonth(),
                default => null,
            };

            $endDate = match ($period) {
                'today' => Carbon::tomorrow(),
                'this_week' => Carbon::now()->endOfWeek()->addSecond(),
                'this_month' => Carbon::now()->endOfMonth()->addSecond(),
                'last_month' => Carbon::now()->startOfMonth(),
                default => null,
            };

            if ($startDate !== null && $endDate !== null) {
                $orders->where('created_at', '>=', $startDate)
                    ->where('created_at', '<', $endDate);
            }
        }

        return [
            'total_orders' => (clone $orders)->count(),

            'total_order_value' => (float) (clone $orders)->sum('total'),

            'total_customers' => $tenant->customers()->count(),

            'orders_by_status' => (clone $orders)
                ->selectRaw('status, COUNT(*) as count')
                ->groupBy('status')
                ->toBase()
                ->pluck('count', 'status')
                ->map(fn ($count) => (int) $count)
                ->all(),
        ];
    }
}
