<?php

namespace Tests\Feature\Routes;

use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\StripeController;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class WebRouteTest extends TestCase
{
    private function findRouteByUri(string $uri)
    {
        return collect(Route::getRoutes())->first(fn ($r) => $r->uri() === $uri);
    }

    private function findRouteByUriAndMethod(string $uri, string $method)
    {
        return collect(Route::getRoutes())->first(fn ($r) => $r->uri() === $uri && in_array($method, $r->methods()));
    }

    public function test_get_root_uses_checkout_controller_index(): void
    {
        $route = $this->findRouteByUri('/');
        $this->assertNotNull($route);
        $this->assertEquals(CheckoutController::class.'@index', $route->getAction('uses'));
    }

    public function test_get_return_uses_checkout_controller_return(): void
    {
        $route = $this->findRouteByUri('return');
        $this->assertNotNull($route);
        $this->assertEquals(CheckoutController::class.'@return', $route->getAction('uses'));
    }

    public function test_post_create_session_uses_stripe_controller(): void
    {
        $route = $this->findRouteByUriAndMethod('ajax/create-checkout-session', 'POST');
        $this->assertNotNull($route);
        $this->assertEquals(StripeController::class.'@createSession', $route->getAction('uses'));
    }

    public function test_get_session_status_uses_stripe_controller(): void
    {
        $route = $this->findRouteByUriAndMethod('ajax/session-status', 'GET');
        $this->assertNotNull($route);
        $this->assertEquals(StripeController::class.'@sessionStatus', $route->getAction('uses'));
    }

    public function test_get_js_file_serves_javascript(): void
    {
        $response = $this->get('/js/app.js');

        $response->assertOk();
        $contentType = $response->headers->get('Content-Type');
        $this->assertTrue(
            str_contains($contentType, 'application/javascript'),
            "Expected Content-Type to contain 'application/javascript', got: {$contentType}"
        );
    }

    public function test_get_js_file_returns_404_for_missing(): void
    {
        $response = $this->get('/js/nonexistent.js');

        $response->assertNotFound();
    }

    public function test_get_js_file_rejects_non_js_extension(): void
    {
        $response = $this->get('/js/app.css');

        $response->assertNotFound();
    }

    public function test_post_create_session_requires_csrf(): void
    {
        $route = collect(Route::getRoutes())->first(function ($route) {
            return $route->uri() === 'ajax/create-checkout-session' && in_array('POST', $route->methods());
        });

        $this->assertNotNull($route);
        $middleware = $route->gatherMiddleware();
        $this->assertTrue(
            in_array('web', $middleware) || in_array('VerifyCsrfToken', $middleware),
            'Create session route should have CSRF protection via web middleware'
        );
    }
}
