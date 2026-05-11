<?php

use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\StripeController;
use Illuminate\Support\Facades\Route;

Route::get('/', [CheckoutController::class, 'index']);
Route::get('/return', [CheckoutController::class, 'return']);
Route::post('/ajax/create-checkout-session', [StripeController::class, 'createSession']);
Route::get('/ajax/session-status', [StripeController::class, 'sessionStatus']);

Route::get('/js/{file}', function ($file) {
    $path = resource_path("js/{$file}");

    if (! file_exists($path)) {
        abort(404);
    }

    return response()->file($path, [
        'Content-Type' => 'application/javascript',
        'Cache-Control' => 'no-cache, no-store, must-revalidate',
        'Pragma' => 'no-cache',
        'Expires' => '0',
    ]);
})->where('file', '[\w\.-]+\.js$');
