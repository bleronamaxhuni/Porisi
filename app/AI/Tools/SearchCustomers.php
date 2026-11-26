<?php

namespace App\AI\Tools;

use App\Models\Tenant;

class SearchCustomers
{
    /**
     * @return array<int, array{
     *     id: int,
     *     name: string,
     *     email: string|null,
     *     phone: string|null,
     *     created_at: string
     * }>
     */
    public function execute(Tenant $tenant): array
    {
        return $tenant->customers()
            ->latest()
            ->limit(20)
            ->get()
            ->map(fn ($customer) => [
                'id' => $customer->id,
                'name' => $customer->name,
                'email' => $customer->email,
                'phone' => $customer->phone,
                'created_at' => $customer->created_at->toDateTimeString(),
            ])
            ->all();
    }
}
