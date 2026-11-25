<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCustomerRequest;
use App\Http\Requests\UpdateCustomerRequest;
use App\Models\Customer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class CustomerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        return inertia('customers/index', [
            'customers' => $tenant->customers()
                ->latest()
                ->paginate(10),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCustomerRequest $request): RedirectResponse
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        $tenant->customers()->create($request->validated());

        return to_route('customers.index');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(
        UpdateCustomerRequest $request,
        Customer $customer
    ): RedirectResponse {
        $tenant = $request->user()->tenants()->firstOrFail();

        $tenant->customers()
            ->findOrFail($customer->id)
            ->update($request->validated());

        return to_route('customers.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(
        Request $request,
        Customer $customer
    ): RedirectResponse {
        $tenant = $request->user()->tenants()->firstOrFail();

        $customer = $tenant->customers()
            ->findOrFail($customer->id);

        if ($customer->orders()->exists()) {
            return back()->withErrors([
                'customer' => 'This customer cannot be deleted because they have existing orders.',
            ]);
        }

        $customer->delete();

        return to_route('customers.index');
    }
}
