export function initStripeCheckout(getFormData, productId, planId, coupon) {
  const button = document.getElementById('checkout-button');
  const errorEl = document.getElementById('checkout-error');
  const spinnerEl = document.getElementById('checkout-spinner');
  const checkoutEl = document.getElementById('checkout');
  const checkoutPage = document.getElementById('checkout-page');

  let currentProductId = productId;
  let currentPlanId = planId;
  let currentCoupon = coupon;

  document.addEventListener('product:change', (e) => {
    currentProductId = e.detail.productId;
  });

  document.addEventListener('plan:change', (e) => {
    currentPlanId = e.detail.planId;
  });

  document.addEventListener('coupon:applied', (e) => {
    currentCoupon = e.detail.couponId;
  });

  document.addEventListener('coupon:invalid', () => {
    currentCoupon = null;
  });

  button.addEventListener('click', async () => {
    const formData = getFormData();
    document.dispatchEvent(new CustomEvent('checkout:submit', {
      detail: { productId: currentProductId, planId: currentPlanId, coupon: currentCoupon }
    }));
    button.disabled = true;
    if (spinnerEl) spinnerEl.classList.remove('hidden');
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    try {
      const response = await fetch('/ajax/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({
          productId: currentProductId,
          planId: currentPlanId,
          coupon: currentCoupon,
          ...formData.data
        })
      });
      if (response.ok) {
        const data = await response.json();
        const stripe = Stripe(window.__CONFIG__.stripePublishableKey);
        const checkout = await stripe.initEmbeddedCheckout({ clientSecret: data.client_secret });
        const mountEl = document.getElementById('checkout-iframe') || checkoutEl;
        if (checkoutPage) checkoutPage.classList.add('hidden');
        checkoutEl.classList.remove('hidden');
        checkout.mount(mountEl);
      } else {
        const data = await response.json();
        errorEl.textContent = data.error || 'An error occurred';
        errorEl.classList.remove('hidden');
        button.disabled = false;
        if (spinnerEl) spinnerEl.classList.add('hidden');
        document.dispatchEvent(new CustomEvent('checkout:error', {
          detail: { message: data.error || 'An error occurred' }
        }));
      }
    } catch (err) {
      errorEl.textContent = err.message || 'An error occurred';
      errorEl.classList.remove('hidden');
      button.disabled = false;
      if (spinnerEl) spinnerEl.classList.add('hidden');
      document.dispatchEvent(new CustomEvent('checkout:error', {
        detail: { message: err.message || 'An error occurred' }
      }));
    }
  });
}
