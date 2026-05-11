<?php

namespace Tests\Feature\Blade;

use Tests\TestCase;

class CheckoutViewTest extends TestCase
{
    public function test_checkout_view_renders_window_config(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('window.__CONFIG__', false);
    }

    public function test_checkout_view_includes_url_params_in_config(): void
    {
        $response = $this->get('/?f=John&l=Doe&e=john@test.com&static=1');

        $response->assertOk();
        $response->assertSee('"urlParams"', false);
        $response->assertSee('"f":"John"', false);
        $response->assertSee('"l":"Doe"', false);
        $response->assertSee('"e":"john@test.com"', false);
    }

    public function test_checkout_view_includes_csrf_meta_tag(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('name="csrf-token"', false);
    }

    public function test_checkout_view_loads_tailwind_cdn(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('cdn.tailwindcss.com', false);
    }

    public function test_checkout_view_loads_stripe_js(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('js.stripe.com/v3/', false);
    }

    public function test_checkout_view_has_no_code_comments(): void
    {
        $response = $this->get('/');
        $content = $response->getContent();

        $htmlComments = preg_match('/<!--(?!<!|\[if)[\s\S]*?-->/', $content);
        $this->assertEquals(0, $htmlComments, 'Blade view should not contain HTML comments');
    }

    public function test_checkout_view_config_url_params_has_expected_structure(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertViewHas('config', function ($config) {
            return array_key_exists('urlParams', $config)
                && array_key_exists('f', $config['urlParams'])
                && array_key_exists('l', $config['urlParams'])
                && array_key_exists('e', $config['urlParams'])
                && array_key_exists('static', $config['urlParams']);
        });
    }
}
