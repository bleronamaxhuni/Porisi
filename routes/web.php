<?php

use App\Http\Controllers\AssistantController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('welcome', [
    'contactEmail' => config('services.contact_form.recipient'),
]))->name('home');

Route::post('contact', ContactController::class)
    ->middleware('throttle:5,1')
    ->name('contact.store');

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
    Route::get('/assistant', fn () => Inertia::render('assistant/index'))
        ->name('assistant.index');

    // conversation
    Route::resource('conversations', ConversationController::class)
        ->only(['index', 'show']);
});

require __DIR__.'/settings.php';
