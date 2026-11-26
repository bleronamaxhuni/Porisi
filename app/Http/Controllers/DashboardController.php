<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        $monthlyOrders = collect(range(5, 0))->map(function (int $monthsAgo) use ($tenant) {
            $month = now()->startOfMonth()->subMonths($monthsAgo);

            return [
                'month' => $month->format('M'),
                'orders' => $tenant->orders()
                    ->whereBetween('created_at', [
                        $month->copy()->startOfMonth(),
                        $month->copy()->endOfMonth(),
                    ])
                    ->count(),
            ];
        });

        $ordersByStatus = $tenant->orders()
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->toBase()
            ->pluck('count', 'status')
            ->map(fn ($count) => (int) $count)
            ->all();

        $recentOrders = $tenant->orders()
            ->with('customer')
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn ($order) => [
                'id' => $order->id,
                'customer' => $order->customer?->name ?? 'Unknown',
                'status' => $order->status,
                'total' => (float) $order->total,
                'created_at' => $order->created_at->format('d M Y'),
            ]);

        $lowStockProducts = $tenant->products()
            ->where('stock', '<=', 5)
            ->orderBy('stock')
            ->limit(5)
            ->get(['id', 'name', 'stock']);

        return Inertia::render('dashboard', [
            'tenant' => $tenant,

            'stats' => [
                'total_orders' => $tenant->orders()->count(),
                'total_products' => $tenant->products()->count(),
                'total_customers' => $tenant->customers()->count(),
                'total_conversations' => $tenant->conversations()->count(),
                'total_order_value' => (float) $tenant->orders()->sum('total'),
                'low_stock_count' => $tenant->products()
                    ->where('stock', '<=', 5)
                    ->count(),
            ],

            'ordersByStatus' => $ordersByStatus,
            'monthlyOrders' => $monthlyOrders,
            'recentOrders' => $recentOrders,
            'lowStockProducts' => $lowStockProducts,
        ]);
    }
}
