<?php

namespace Tests\Feature\Integration;

use App\Services\StripeSessionService;
use Tests\TestCase;

class CheckoutFlowTest extends TestCase
{
    private function mockStripeSession(string $clientSecret)
    {
        $mock = new \stdClass;
        $mock->client_secret = $clientSecret;

        $this->mock(StripeSessionService::class, function ($mock) use ($clientSecret) {
            $mock->shouldReceive('setApiKey')->once()->andReturnSelf();
            $mock->shouldReceive('create')->once()->andReturn((object) ['client_secret' => $clientSecret]);
        });
    }

    public function test_full_checkout_page_loads_with_all_sections(): void
    {
        $response = $this->get('/');
        $response->assertOk();
        $response->assertSee('id="medication-tabs"', false);
        $response->assertSee('id="product-cards"', false);
        $response->assertSee('id="plan-options"', false);
        $response->assertSee('id="pricing-display"', false);
        $response->assertSee('id="coupon-section"', false);
        $response->assertSee('id="user-form"', false);
        $response->assertSee('id="checkout-button"', false);
        $response->assertSee('id="checkout-error"', false);
        $response->assertSee('id="checkout"', false);
    }

    public function test_create_session_with_valid_data_and_coupon(): void
    {
        $this->mockStripeSession('cs_test_secret123');

        $response = $this->postJson('/ajax/create-checkout-session', [
            'productId' => 'p_1',
            'planId' => 'plan_tirz_inj_m2m',
            'coupon' => 'cpn_test_tirz_default',
            'first_name' => 'John',
            'last_name' => 'Doe',
            'email' => 'john@example.com',
            'street' => '123 Main St',
            'city' => 'Austin',
            'state' => 'TX',
            'zip' => '78701',
        ]);

        $response->assertOk();
        $response->assertJsonStructure(['client_secret']);
    }

    public function test_create_session_with_valid_data_without_coupon(): void
    {
        $this->mockStripeSession('cs_test_secret456');

        $response = $this->postJson('/ajax/create-checkout-session', [
            'productId' => 'p_1',
            'planId' => 'plan_tirz_inj_m2m',
            'coupon' => null,
            'first_name' => 'Jane',
            'last_name' => 'Smith',
            'email' => 'jane@example.com',
            'street' => '456 Oak Ave',
            'city' => 'Denver',
            'state' => 'CO',
            'zip' => '80201',
        ]);

        $response->assertOk();
        $response->assertJsonStructure(['client_secret']);
    }

    public function test_return_page_fetches_session_status(): void
    {
        $response = $this->get('/return?session_id=cs_test_123');

        $response->assertOk();
        $response->assertViewIs('return');
        $response->assertViewHas('session_id', 'cs_test_123');
    }

    public function test_js_module_route_serves_app_js(): void
    {
        $response = $this->get('/js/app.js');

        $response->assertOk();
        $contentType = $response->headers->get('Content-Type');
        $this->assertTrue(
            str_contains($contentType, 'application/javascript'),
            "Expected Content-Type to contain 'application/javascript', got: {$contentType}"
        );
    }

    public function test_validation_error_includes_field_messages(): void
    {
        $response = $this->postJson('/ajax/create-checkout-session', [
            'productId' => 'p_1',
            'planId' => 'plan_tirz_inj_m2m',
            'email' => 'invalid-email',
            'first_name' => '',
            'last_name' => '',
            'street' => '',
            'city' => '',
            'state' => '',
            'zip' => '',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonStructure(['error', 'messages']);
        $response->assertJsonPath('error', 'Validation failed');
    }
}
