<?php

namespace Tests\Feature\Controllers;

use Tests\TestCase;

class CheckoutControllerTest extends TestCase
{
    public function test_index_returns_checkout_view(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertViewIs('checkout');
    }

    public function test_index_passes_products_to_view(): void
    {
        $response = $this->get('/');

        $response->assertViewHas('config', function ($config) {
            return isset($config['products']) && count($config['products']) === 4;
        });
    }

    public function test_index_passes_stripe_publishable_key(): void
    {
        $response = $this->get('/');

        $response->assertViewHas('config', function ($config) {
            return array_key_exists('stripePublishableKey', $config);
        });
    }

    public function test_index_passes_url_params_to_view(): void
    {
        $response = $this->get('/?f=John&l=Doe&e=john@test.com&static=1');

        $response->assertViewHas('config', function ($config) {
            return isset($config['urlParams'])
                && $config['urlParams']['f'] === 'John'
                && $config['urlParams']['l'] === 'Doe'
                && $config['urlParams']['e'] === 'john@test.com'
                && $config['urlParams']['static'] === true;
        });
    }

    public function test_index_url_params_default_to_null(): void
    {
        $response = $this->get('/');

        $response->assertViewHas('config', function ($config) {
            return isset($config['urlParams'])
                && $config['urlParams']['f'] === null
                && $config['urlParams']['l'] === null
                && $config['urlParams']['e'] === null
                && $config['urlParams']['static'] === false;
        });
    }

    public function test_index_static_param_parses_truthy_values(): void
    {
        $response = $this->get('/?static=1');

        $response->assertViewHas('config', function ($config) {
            return $config['urlParams']['static'] === true;
        });
    }

    public function test_return_returns_return_view(): void
    {
        $response = $this->get('/return?session_id=cs_test_123');

        $response->assertOk();
        $response->assertViewIs('return');
    }

    public function test_return_passes_session_id_to_view(): void
    {
        $response = $this->get('/return?session_id=cs_test_123');

        $response->assertViewHas('session_id', 'cs_test_123');
    }
}
