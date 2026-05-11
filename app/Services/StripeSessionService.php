<?php

namespace App\Services;

use Stripe\Checkout\Session as StripeSession;
use Stripe\Stripe;

class StripeSessionService
{
    public function setApiKey(string $key): void
    {
        Stripe::setApiKey($key);
    }

    public function create(array $params)
    {
        return StripeSession::create($params);
    }

    public function retrieve(string $sessionId)
    {
        return StripeSession::retrieve($sessionId);
    }

    public function fakeSession(string $clientSecret): object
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

    public function fakeStatus(string $status, string $paymentStatus): object
    {
        return new class($status, $paymentStatus)
        {
            public string $status;

            public string $payment_status;

            public function __construct(string $s, string $ps)
            {
                $this->status = $s;
                $this->payment_status = $ps;
            }
        };
    }
}
