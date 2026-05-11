<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Checkout</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        window.__CONFIG__ = @json($config);
    </script>
</head>

<body class="bg-gray-50 min-h-screen">
    <main class="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-center">Checkout</h1>
        <div id="checkout-page" class="space-y-8">
            <section id="medication-tabs" class="flex gap-2 justify-center"></section>
            <section id="product-cards" class="grid grid-cols-1 sm:grid-cols-2 gap-4"></section>
            <section id="plan-options" class="flex flex-wrap gap-4"></section>
            <section id="pricing-display" class="text-center text-2xl font-semibold text-gray-900"></section>
            <section id="coupon-section" class="flex flex-col sm:flex-row items-start sm:items-center gap-2"></section>
            <section id="user-form" class="grid grid-cols-1 sm:grid-cols-2 gap-4"></section>
            <div class="flex flex-col items-center gap-4">
                <button id="checkout-button"
                    class="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-lg transition-colors duration-200 flex items-center justify-center gap-2">
                    <span id="checkout-spinner" class="hidden">
                        <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none"
                            viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                stroke-width="4"></circle>
                            <path class="opacity-75" fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                            </path>
                        </svg>
                    </span>
                    Proceed to Checkout
                </button>
                <div id="checkout-error"
                    class="hidden w-full bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-sm">
                </div>
            </div>
        </div>
        <div id="checkout" class="hidden">
            <div id="checkout-iframe"></div>
        </div>
    </main>
    <script src="https://js.stripe.com/v3/"></script>
    <script type="module" src="/js/app.js"></script>
</body>

</html>
