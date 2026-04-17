<?php

use App\Http\Controllers\RestaurantController;
use App\Http\Controllers\OrderController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Restaurants
    Route::get('/restaurants', [RestaurantController::class, 'index']);
    Route::get('/restaurants/{id}', [RestaurantController::class, 'show']);
    Route::get('/restaurants/{id}/analytics', [RestaurantController::class, 'analytics']);

    // Orders
    Route::get('/orders', [OrderController::class, 'index']);

    // Analytics
    Route::get('/analytics/top-restaurants', [OrderController::class, 'topRestaurants']);
});
