<?php

namespace App\AI\Tools;

use App\Models\Product;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class CheckStock
{
    /**
     * @return array{
     *     product_id: int,
     *     product_name: string,
     *     stock: int,
     *     in_stock: bool
     * }
     */
    public function execute(Tenant $tenant, int $productId): array
    {
        $product = $tenant->products()
            ->find($productId);

        if (! $product instanceof Product) {
            throw new ModelNotFoundException('Product not found.');
        }

        return [
            'product_id' => $product->id,
            'product_name' => $product->name,
            'stock' => $product->stock,
            'in_stock' => $product->stock > 0,
        ];
    }
}
