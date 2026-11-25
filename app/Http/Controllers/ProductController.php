<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        return inertia('products/index', [
            'products' => $tenant->products()
                ->latest()
                ->paginate(10),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreProductRequest $request): RedirectResponse
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        $tenant->products()->create($request->validated());

        return to_route('products.index');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        $tenant->products()
            ->findOrFail($product->id)
            ->update($request->validated());

        return to_route('products.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Product $product): RedirectResponse
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        $tenant->products()
            ->findOrFail($product->id)
            ->delete();

        return to_route('products.index');
    }
}
