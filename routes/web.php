<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        $tenant = request()->user()->tenants()->first();

        return Inertia::render('dashboard', [
            'tenant' => $tenant,
        ]);
    })->name('dashboard');
});

require __DIR__.'/settings.php';
