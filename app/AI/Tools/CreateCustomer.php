<?php

namespace App\AI\Tools;

use App\Models\Tenant;

class CreateCustomer
{
    /**
     * @return array{
     *     customer_id: int,
     *     name: string,
     *     phone: string|null,
     *     address: string|null
     * }
     */
    public function execute(
        Tenant $tenant,
        string $name,
        ?string $phone = null,
        ?string $address = null,
        ?string $notes = null,
    ): array {
        $customer = $tenant->customers()->create([
            'name' => $name,
            'phone' => $phone,
            'address' => $address,
            'notes' => $notes,
        ]);

        return [
            'customer_id' => $customer->id,
            'name' => $customer->name,
            'phone' => $customer->phone,
            'address' => $customer->address,
        ];
    }
}
