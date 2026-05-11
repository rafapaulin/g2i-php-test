<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>

<body class="bg-gray-50 min-h-screen">
    <main class="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <div id="return-status" data-session-id="{{ $session_id }}" data-default-status="pending">
            <p class="text-gray-500 text-center">Loading order status...</p>
        </div>
    </main>
    <script type="module">
        const sessionId = document.getElementById('return-status').dataset.sessionId;
        fetch(`/ajax/session-status?session_id=${sessionId}`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch session status');
                return res.json();
            })
            .then(data => {
                const el = document.getElementById('return-status');
                if (data.status === 'complete' && data.payment_status === 'paid') {
                    el.innerHTML =
                        '<div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg"><h2 class="text-lg font-semibold">Payment Successful</h2><p>Thank you for your order! Your payment has been processed.</p></div>';
                } else if (data.status === 'expired') {
                    el.innerHTML =
                        '<div class="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg"><h2 class="text-lg font-semibold">Session Expired</h2><p>Your checkout session has expired. Please try again.</p></div>';
                } else {
                    el.innerHTML =
                        '<div class="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded-lg"><h2 class="text-lg font-semibold">Payment Pending</h2><p>Your payment is being processed. Please wait...</p></div>';
                }
            })
            .catch(() => {
                document.getElementById('return-status').innerHTML =
                    '<div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg"><h2 class="text-lg font-semibold">Error</h2><p>Unable to verify payment status. Please contact support.</p></div>';
            });
    </script>
</body>

</html>
