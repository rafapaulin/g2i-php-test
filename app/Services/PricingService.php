<?php

namespace App\Services;

class PricingService
{
    public function getDisplayPrice(array $plan, bool $isStatic): array
    {
        $base = $plan['totalPrice'];

        if ($isStatic) {
            $current = $plan['staticPrice'] ?? $plan['discountedPrice'] ?? $base;
        } else {
            $current = $plan['discountedPrice'] ?? $base;
        }

        return ['base' => $base, 'current' => $current];
    }

    public function getEffectiveCoupon(array $plan, ?string $manualCoupon, bool $isStatic): ?string
    {
        if ($isStatic) {
            return $plan['static_coupon_id'] ?? $plan['coupon_id'] ?? null;
        }

        if ($manualCoupon !== null && $manualCoupon !== '') {
            return $manualCoupon;
        }

        return $plan['coupon_id'] ?? null;
    }
}
