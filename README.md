# PHP + JavaScript Checkout

Single-page checkout experience built with Laravel 11, vanilla JavaScript, and Stripe Embedded Checkout.

## Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+ (for JS tests only)
- Stripe account in test mode

## Setup

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
```

### Environment Variables

Set these in your `.env` file:

| Variable | Description |
| --- | --- |
| `STRIPE_PUBLISHABLE_KEY` | Stripe test publishable key (`pk_test_...`) |
| `STRIPE_SECRET_KEY` | Stripe test secret key (`sk_test_...`) |

## Run Locally

```bash
php artisan serve
```

Open [http://localhost:8000](http://localhost:8000).

## Test Card

Use Stripe test card **4242 4242 4242 4242** with any future expiry date and any CVC.

## URL Parameters

| Param | Example | Effect |
| --- | --- | --- |
| `?static=1` | `?static=1` | Uses `staticPrice` and `static_coupon_id`; disables manual coupon input |
| `?f=John&l=Doe&e=john@test.com` | `?f=John&l=Doe&e=john@example.com` | Prefills first name, last name, and email; makes those fields readonly |

## Tests

### PHP (PHPUnit)

```bash
composer test
# or: php artisan test
```

### JavaScript (Vitest)

```bash
npm test
# or: npx vitest run
```

### Test Data

Testing products can be found at `resources/data/products.json`.

## Architecture Decisions

See [ARCHITECTURE.md](ARCHITECTURE.md).
