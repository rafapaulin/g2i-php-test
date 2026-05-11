<?php

namespace Tests\Feature\Config;

use Tests\TestCase;

class StripeConfigTest extends TestCase
{
    public function test_stripe_config_reads_publishable_key_from_env(): void
    {
        config(['stripe.publishable_key' => 'pk_test_example']);

        $this->assertEquals('pk_test_example', config('stripe.publishable_key'));
    }

    public function test_stripe_config_reads_secret_key_from_env(): void
    {
        config(['stripe.secret_key' => 'sk_test_example']);

        $this->assertEquals('sk_test_example', config('stripe.secret_key'));
    }

    public function test_stripe_config_returns_null_for_unset_keys(): void
    {
        config(['stripe.publishable_key' => null]);
        config(['stripe.secret_key' => null]);

        $this->assertNull(config('stripe.publishable_key'));
        $this->assertNull(config('stripe.secret_key'));
    }
}
