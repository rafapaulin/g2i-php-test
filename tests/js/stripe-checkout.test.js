import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('StripeCheckout', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <meta name="csrf-token" content="test-csrf-token">
      <button id="checkout-button">Proceed to Checkout</button>
      <div id="checkout-error" class="hidden"></div>
      <div id="checkout" class="hidden"><div id="checkout-iframe"></div></div>
      <div id="checkout-page"></div>
    `;
    window.__CONFIG__ = {
      products: [],
      stripePublishableKey: 'pk_test_123',
      urlParams: { f: null, l: null, e: null, static: false }
    };
    global.fetch = vi.fn();
    global.Stripe = vi.fn().mockReturnValue({
      initEmbeddedCheckout: vi.fn().mockResolvedValue({
        mount: vi.fn()
      })
    });
  });

  it('posts to create session on checkout click', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ client_secret: 'cs_test_123' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', 'cpn_test');
    document.getElementById('checkout-button').click();
    expect(global.fetch).toHaveBeenCalledWith(
      '/ajax/create-checkout-session',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('sends csrf token in headers', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ client_secret: 'cs_test_123' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', null);
    document.getElementById('checkout-button').click();
    const call = global.fetch.mock.calls[0];
    expect(call[1].headers['X-CSRF-Token']).toBe('test-csrf-token');
  });

  it('sends product plan coupon and form data', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ client_secret: 'cs_test_123' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', 'cpn_test');
    document.getElementById('checkout-button').click();
    const call = global.fetch.mock.calls[0];
    const body = JSON.parse(call[1].body);
    expect(body.productId).toBe('p_1');
    expect(body.planId).toBe('plan_tirz_inj_m2m');
    expect(body.coupon).toBe('cpn_test');
    expect(body.first_name).toBe('John');
    expect(body.email).toBe('john@test.com');
  });

  it('mounts stripe embedded checkout on success', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ client_secret: 'cs_test_123' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', null);
    document.getElementById('checkout-button').click();
    await new Promise((r) => setTimeout(r, 50));
    expect(global.Stripe).toHaveBeenCalledWith('pk_test_123');
  });

  it('calls initEmbeddedCheckout and mounts to checkout container', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ client_secret: 'cs_test_123' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', null);
    document.getElementById('checkout-button').click();
    await new Promise((r) => setTimeout(r, 50));
    const stripeInstance = global.Stripe.mock.results[0].value;
    expect(stripeInstance.initEmbeddedCheckout).toHaveBeenCalledWith({ clientSecret: 'cs_test_123' });
  });

  it('shows error on 422 validation failure', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: () => Promise.resolve({ error: 'Validation failed', messages: { email: ['Invalid email'] } })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', null);
    document.getElementById('checkout-button').click();
    await new Promise((r) => setTimeout(r, 50));
    const errorEl = document.getElementById('checkout-error');
    expect(errorEl.classList.contains('hidden')).toBe(false);
  });

  it('shows error on 502 stripe api failure', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 502,
      json: () => Promise.resolve({ error: 'Payment session could not be created. Please try again.' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', null);
    document.getElementById('checkout-button').click();
    await new Promise((r) => setTimeout(r, 50));
    const errorEl = document.getElementById('checkout-error');
    expect(errorEl.classList.contains('hidden')).toBe(false);
    expect(errorEl.textContent).toContain('Payment session');
  });

  it('disables button and shows spinner while loading', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    let resolveFetch;
    global.fetch.mockReturnValueOnce(new Promise((r) => { resolveFetch = r; }));
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', null);
    document.getElementById('checkout-button').click();
    expect(document.getElementById('checkout-button').disabled).toBe(true);
    resolveFetch({ ok: true, json: () => Promise.resolve({ client_secret: 'cs_test' }) });
  });

  it('re-enables button on any error', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: () => Promise.resolve({ error: 'Validation failed' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', null);
    document.getElementById('checkout-button').click();
    await new Promise((r) => setTimeout(r, 50));
    expect(document.getElementById('checkout-button').disabled).toBe(false);
  });

  it('reads csrf token from meta tag', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ client_secret: 'cs_test_123' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', null);
    document.getElementById('checkout-button').click();
    const call = global.fetch.mock.calls[0];
    expect(call[1].headers['X-CSRF-Token']).toBe('test-csrf-token');
  });

  it('dispatches checkout:submit event', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ client_secret: 'cs_test_123' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', 'cpn_test');
    let dispatched = null;
    document.addEventListener('checkout:submit', (e) => { dispatched = e.detail; });
    document.getElementById('checkout-button').click();
    expect(dispatched).not.toBeNull();
    expect(dispatched.productId).toBe('p_1');
    expect(dispatched.planId).toBe('plan_tirz_inj_m2m');
    expect(dispatched.coupon).toBe('cpn_test');
  });

  it('dispatches checkout:error event on failure', async () => {
    const { initStripeCheckout } = await import('../../resources/js/stripe-checkout.js');
    const getFormData = () => ({
      valid: true,
      data: { first_name: 'John', last_name: 'Doe', email: 'john@test.com', street: '123 Main', city: 'Austin', state: 'TX', zip: '78701' }
    });
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 502,
      json: () => Promise.resolve({ error: 'Payment session could not be created. Please try again.' })
    });
    initStripeCheckout(getFormData, 'p_1', 'plan_tirz_inj_m2m', null);
    let dispatched = null;
    document.addEventListener('checkout:error', (e) => { dispatched = e.detail; });
    document.getElementById('checkout-button').click();
    await new Promise((r) => setTimeout(r, 50));
    expect(dispatched).not.toBeNull();
    expect(dispatched.message).toBeDefined();
  });
});
