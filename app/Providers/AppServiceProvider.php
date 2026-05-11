<?php

namespace App\Providers;

use App\Services\ProductService;
use App\Services\StripeSessionService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(ProductService::class, function ($app) {
            return new ProductService(resource_path('data/products.json'));
        });

        $this->app->singleton(StripeSessionService::class);
    }

    public function boot(): void
    {
    }
}
