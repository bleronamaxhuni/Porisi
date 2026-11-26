<?php

use App\Http\Controllers\AssistantController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // products
    Route::resource('products', ProductController::class)
        ->only(['index', 'store', 'update', 'destroy']);

    // customers
    Route::resource('customers', CustomerController::class)
        ->only(['index', 'store', 'update', 'destroy']);

    // orders
    Route::resource('orders', OrderController::class)
        ->only(['index', 'store', 'update', 'destroy']);

    // asistant
    Route::post('/assistant/reply', AssistantController::class)
        ->name('assistant.reply');
});

require __DIR__.'/settings.php';
