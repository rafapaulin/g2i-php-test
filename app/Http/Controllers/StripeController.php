<?php

namespace App\Http\Controllers;

use App\Services\PricingService;
use App\Services\ProductService;
use App\Services\StripeSessionService;
use Illuminate\Http\Request;
use Illuminate\Log\LogManager;
use Stripe\Exception\ApiErrorException;

class StripeController extends Controller
{
    public function __construct(
        private ProductService $products,
        private PricingService $pricing,
        private StripeSessionService $stripe,
        private LogManager $log,
    ) {}

    public function createSession(Request $request)
    {
        $validated = $request->validate([
            'productId' => 'required|string',
            'planId' => 'required|string',
            'coupon' => 'nullable|string',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email',
            'street' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'state' => 'required|string|size:2',
            'zip' => 'required|string|max:10',
        ]);

        $plan = $this->products->findPlan($validated['productId'], $validated['planId']);
        $isStatic = (bool) ($request->query('static') ?? false);
        $effectiveCoupon = $this->pricing->getEffectiveCoupon(
            $plan ?? [],
            $validated['coupon'] ?? null,
            $isStatic,
        );

        $this->stripe->setApiKey(config('stripe.secret_key'));

        try {
            $session = $this->stripe->create([
                'ui_mode' => 'embedded_page',
                'redirect_on_completion' => 'always',
                'return_url' => url('/return').'?session_id={CHECKOUT_SESSION_ID}',
                'line_items' => [
                    [
                        'price' => $plan['priceId'],
                        'quantity' => 1,
                    ],
                ],
                'mode' => 'payment',
                'customer_email' => $validated['email'],
                'discounts' => $effectiveCoupon ? [['coupon' => $effectiveCoupon]] : [],
                'metadata' => [
                    'product_id' => $validated['productId'],
                    'plan_id' => $validated['planId'],
                    'first_name' => $validated['first_name'],
                    'last_name' => $validated['last_name'],
                    'street' => $validated['street'],
                    'city' => $validated['city'],
                    'state' => $validated['state'],
                    'zip' => $validated['zip'],
                ],
            ]);

            return response()->json(['client_secret' => $session->client_secret]);
        } catch (ApiErrorException $e) {
            $this->log->error('Stripe session creation failed', [
                'exception' => $e->getMessage(),
            ]);

            return response()->json([
                'error' => 'Payment session could not be created. Please try again.',
            ], 502);
        }
    }

    public function sessionStatus(Request $request)
    {
        $sessionId = $request->query('session_id');

        $this->stripe->setApiKey(config('stripe.secret_key'));

        try {
            $session = $this->stripe->retrieve($sessionId);

            return response()->json([
                'status' => $session->status,
                'payment_status' => $session->payment_status,
            ]);
        } catch (ApiErrorException $e) {
            if ($e->getHttpStatus() === 404) {
                abort(404);
            }

            $this->log->error('Stripe session retrieval failed', [
                'exception' => $e->getMessage(),
            ]);

            return response()->json([
                'error' => 'Payment session could not be retrieved. Please try again.',
            ], 502);
        }
    }
}
