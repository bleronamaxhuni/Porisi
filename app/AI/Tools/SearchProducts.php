<?php

namespace App\AI\Tools;

use App\Models\Tenant;

class SearchProducts
{
    /**
     * @return array<int, array{
     *     id: int,
     *     name: string,
     *     description: string|null,
     *     price: float,
     *     stock: int
     * }>
     */
    public function execute(Tenant $tenant, string $search): array
    {
        return $tenant->products()
            ->where(function ($query) use ($search) {
                $query->where('name', 'ilike', "%{$search}%")
                    ->orWhere('description', 'ilike', "%{$search}%");
            })
            ->get(['id', 'name', 'description', 'price', 'stock'])
            ->map(fn ($product) => [
                'id' => $product->id,
                'name' => $product->name,
                'description' => $product->description,
                'price' => $product->price,
                'stock' => $product->stock,
            ])
            ->values()
            ->all();
    }
}
