<?php

namespace App\AI\Tools;

use App\Models\Tenant;

class LowStockProducts
{
    /**
     * @return array<int, array{
     *     id: int,
     *     name: string,
     *     stock: int,
     *     price: float
     * }>
     */
    public function execute(Tenant $tenant): array
    {
        return $tenant->products()
            ->where('stock', '<=', 5)
            ->orderBy('stock')
            ->get()
            ->map(fn ($product) => [
                'id' => $product->id,
                'name' => $product->name,
                'stock' => (int) $product->stock,
                'price' => (float) $product->price,
            ])
            ->all();
    }
}
