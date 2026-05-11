<?php

namespace Tests\Feature\Controllers;

use App\Services\PricingService;
use App\Services\StripeSessionService;
use Mockery;
use Stripe\Exception\ApiErrorException;
use Tests\TestCase;

class StripeControllerTest extends TestCase
{
    private array $validPayload;

    protected function setUp(): void
    {
        parent::setUp();

        $this->validPayload = [
            'productId' => 'p_1',
            'planId' => 'plan_tirz_inj_m2m',
            'coupon' => 'YUkwSCHi',
            'first_name' => 'John',
            'last_name' => 'Doe',
            'email' => 'john@example.com',
            'street' => '123 Main St',
            'city' => 'Austin',
            'state' => 'TX',
            'zip' => '78701',
        ];
    }

    private function mockStripe(): Mockery\MockInterface
    {
        $mock = Mockery::mock(StripeSessionService::class);
        $this->app->instance(StripeSessionService::class, $mock);

        return $mock;
    }

    private function fakeSession(string $clientSecret): object
    {
        return new class($clientSecret)
        {
            public string $client_secret;

            public function __construct(string $cs)
            {
                $this->client_secret = $cs;
            }
        };
    }

    public function test_create_session_returns_client_secret_on_success(): void
    {
        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('create')
            ->once()
            ->andReturn($this->fakeSession('cs_test_secret123'));

        $response = $this->postJson('/ajax/create-checkout-session', $this->validPayload);

        $response->assertOk();
        $response->assertJson(['client_secret' => 'cs_test_secret123']);
    }

    public function test_create_session_passes_correct_line_items(): void
    {
        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('create')
            ->once()
            ->withArgs(function ($params) {
                return $params['line_items'][0]['price'] === 'price_1TVj1mE2e1h05cl1wuTx2uEc'
                    && $params['line_items'][0]['quantity'] === 1;
            })
            ->andReturn($this->fakeSession('cs_test_secret123'));

        $response = $this->postJson('/ajax/create-checkout-session', $this->validPayload);

        $response->assertOk();
    }

    public function test_create_session_passes_coupon_as_discount(): void
    {
        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('create')
            ->once()
            ->withArgs(function ($params) {
                return $params['discounts'] === [['coupon' => 'YUkwSCHi']];
            })
            ->andReturn($this->fakeSession('cs_test_secret123'));

        $response = $this->postJson('/ajax/create-checkout-session', $this->validPayload);

        $response->assertOk();
    }

    public function test_create_session_omits_discounts_when_no_coupon(): void
    {
        $payload = $this->validPayload;
        $payload['coupon'] = null;

        $this->mock(PricingService::class)
            ->shouldReceive('getEffectiveCoupon')
            ->andReturn(null);

        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('create')
            ->once()
            ->withArgs(function ($params) {
                return $params['discounts'] === [];
            })
            ->andReturn($this->fakeSession('cs_test_secret123'));

        $response = $this->postJson('/ajax/create-checkout-session', $payload);
        $response->assertOk();
    }

    public function test_create_session_passes_shipping_in_metadata(): void
    {
        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('create')
            ->once()
            ->withArgs(function ($params) {
                return $params['metadata']['street'] === '123 Main St'
                    && $params['metadata']['city'] === 'Austin'
                    && $params['metadata']['state'] === 'TX'
                    && $params['metadata']['zip'] === '78701';
            })
            ->andReturn($this->fakeSession('cs_test_secret123'));

        $response = $this->postJson('/ajax/create-checkout-session', $this->validPayload);

        $response->assertOk();
    }

    public function test_create_session_passes_customer_email(): void
    {
        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('create')
            ->once()
            ->withArgs(function ($params) {
                return $params['customer_email'] === 'john@example.com';
            })
            ->andReturn($this->fakeSession('cs_test_secret123'));

        $response = $this->postJson('/ajax/create-checkout-session', $this->validPayload);

        $response->assertOk();
    }

    public function test_create_session_returns_422_on_validation_failure(): void
    {
        $payload = $this->validPayload;
        unset($payload['email']);

        $response = $this->postJson('/ajax/create-checkout-session', $payload);

        $response->assertUnprocessable();
        $response->assertJsonStructure(['error', 'messages']);
    }

    public function test_create_session_validates_email_format(): void
    {
        $payload = $this->validPayload;
        $payload['email'] = 'not-an-email';

        $response = $this->postJson('/ajax/create-checkout-session', $payload);

        $response->assertUnprocessable();
        $response->assertJsonPath('messages.email', function ($messages) {
            return count($messages) > 0;
        });
    }

    public function test_create_session_validates_state_size(): void
    {
        $payload = $this->validPayload;
        $payload['state'] = 'TEXAS';

        $response = $this->postJson('/ajax/create-checkout-session', $payload);

        $response->assertUnprocessable();
        $response->assertJsonPath('messages.state', function ($messages) {
            return count($messages) > 0;
        });
    }

    public function test_create_session_returns_502_on_stripe_api_error(): void
    {
        $apiError = Mockery::mock(ApiErrorException::class);

        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('create')
            ->once()
            ->andThrow($apiError);

        $response = $this->postJson('/ajax/create-checkout-session', $this->validPayload);

        $response->assertStatus(502);
        $response->assertJsonStructure(['error']);
    }

    public function test_session_status_returns_status_and_payment_status(): void
    {
        $session = new class
        {
            public string $status = 'complete';

            public string $payment_status = 'paid';
        };

        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('retrieve')
            ->with('cs_test_123')
            ->andReturn($session);

        $response = $this->getJson('/ajax/session-status?session_id=cs_test_123');

        $response->assertOk();
        $response->assertJson([
            'status' => 'complete',
            'payment_status' => 'paid',
        ]);
    }

    public function test_session_status_returns_404_for_missing_session(): void
    {
        $apiError = Mockery::mock(ApiErrorException::class);
        $apiError->shouldReceive('getHttpStatus')->andReturn(404);

        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('retrieve')
            ->with('cs_missing')
            ->andThrow($apiError);

        $response = $this->getJson('/ajax/session-status?session_id=cs_missing');

        $response->assertStatus(404);
    }

    public function test_create_session_uses_embedded_mode(): void
    {
        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('create')
            ->once()
            ->withArgs(function ($params) {
                return $params['ui_mode'] === 'embedded_page';
            })
            ->andReturn($this->fakeSession('cs_test_secret123'));

        $response = $this->postJson('/ajax/create-checkout-session', $this->validPayload);

        $response->assertOk();
    }

    public function test_create_session_includes_return_url(): void
    {
        $this->mockStripe()
            ->shouldReceive('setApiKey')
            ->once()
            ->shouldReceive('create')
            ->once()
            ->withArgs(function ($params) {
                return str_contains($params['return_url'], '/return')
                    && str_contains($params['return_url'], '{CHECKOUT_SESSION_ID}');
            })
            ->andReturn($this->fakeSession('cs_test_secret123'));

        $response = $this->postJson('/ajax/create-checkout-session', $this->validPayload);

        $response->assertOk();
    }
}
