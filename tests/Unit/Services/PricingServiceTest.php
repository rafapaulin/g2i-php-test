<?php

namespace Tests\Unit\Services;

use App\Services\PricingService;
use PHPUnit\Framework\TestCase;

class PricingServiceTest extends TestCase
{
    private PricingService $service;

    protected function setUp(): void
    {
        $this->service = new PricingService;
    }

    public function test_get_display_price_normal_with_discounted(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'totalPrice' => 399,
            'discountedPrice' => 197,
            'staticPrice' => 279,
        ];

        $result = $this->service->getDisplayPrice($plan, false);

        $this->assertEquals(['base' => 399, 'current' => 197], $result);
    }

    public function test_get_display_price_normal_without_discounted(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'totalPrice' => 399,
            'discountedPrice' => null,
            'staticPrice' => null,
        ];

        $result = $this->service->getDisplayPrice($plan, false);

        $this->assertEquals(['base' => 399, 'current' => 399], $result);
    }

    public function test_get_display_price_static_with_static_price(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'totalPrice' => 399,
            'discountedPrice' => 197,
            'staticPrice' => 279,
        ];

        $result = $this->service->getDisplayPrice($plan, true);

        $this->assertEquals(['base' => 399, 'current' => 279], $result);
    }

    public function test_get_display_price_static_null_static_with_discounted(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'totalPrice' => 399,
            'discountedPrice' => 297,
            'staticPrice' => null,
        ];

        $result = $this->service->getDisplayPrice($plan, true);

        $this->assertEquals(['base' => 399, 'current' => 297], $result);
    }

    public function test_get_display_price_static_null_static_null_discounted(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'totalPrice' => 399,
            'discountedPrice' => null,
            'staticPrice' => null,
        ];

        $result = $this->service->getDisplayPrice($plan, true);

        $this->assertEquals(['base' => 399, 'current' => 399], $result);
    }

    public function test_get_effective_coupon_static_with_static_coupon_id(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'coupon_id' => 'cpn_default',
            'static_coupon_id' => 'cpn_static',
        ];

        $result = $this->service->getEffectiveCoupon($plan, null, true);

        $this->assertEquals('cpn_static', $result);
    }

    public function test_get_effective_coupon_static_null_static_coupon_falls_back(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'coupon_id' => 'cpn_default',
            'static_coupon_id' => null,
        ];

        $result = $this->service->getEffectiveCoupon($plan, null, true);

        $this->assertEquals('cpn_default', $result);
    }

    public function test_get_effective_coupon_manual_coupon_valid(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'coupon_id' => 'cpn_default',
            'static_coupon_id' => null,
        ];

        $result = $this->service->getEffectiveCoupon($plan, 'cpn_manual', false);

        $this->assertEquals('cpn_manual', $result);
    }

    public function test_get_effective_coupon_no_manual_with_coupon_id(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'coupon_id' => 'cpn_default',
            'static_coupon_id' => null,
        ];

        $result = $this->service->getEffectiveCoupon($plan, null, false);

        $this->assertEquals('cpn_default', $result);
    }

    public function test_get_effective_coupon_no_manual_no_coupon_id(): void
    {
        $plan = [
            'planId' => 'plan_test',
            'coupon_id' => null,
            'static_coupon_id' => null,
        ];

        $result = $this->service->getEffectiveCoupon($plan, null, false);

        $this->assertNull($result);
    }
}
