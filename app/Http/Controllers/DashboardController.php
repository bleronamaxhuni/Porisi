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

        return Inertia::render('dashboard', [
            'tenant' => $tenant,
        ]);
    }
}
