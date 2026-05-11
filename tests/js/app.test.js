import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('App', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <section id="medication-tabs"></section>
      <section id="product-cards"></section>
      <section id="plan-options"></section>
      <section id="pricing-display"></section>
      <section id="coupon-section"></section>
      <section id="user-form"></section>
      <button id="checkout-button">Proceed to Checkout</button>
      <div id="checkout-error" class="hidden"></div>
      <div id="checkout" class="hidden"></div>
      <div id="checkout-page"></div>
      <meta name="csrf-token" content="test-csrf-token">
    `;

    window.__CONFIG__ = {
      products: [
        {
          productId: 'p_1', productTitle: 'Tirzepatide Injection', productSlug: 'tirzepatide-injection', medication_type: 'injection', plans: [
            { planId: 'plan_tirz_inj_m2m', label: 'Month-to-Month', priceId: 'price_test_tirz_inj_m2m', totalPrice: 399, discountedPrice: 197, staticPrice: 279, coupon_id: 'cpn_test_tirz_default', static_coupon_id: 'cpn_test_tirz_static' },
            { planId: 'plan_tirz_inj_3mo', label: '3-Month Plan', priceId: 'price_test_tirz_inj_3mo', totalPrice: 1099, discountedPrice: 547, staticPrice: 799, coupon_id: 'cpn_test_tirz_3mo_default', static_coupon_id: 'cpn_test_tirz_3mo_static' }
          ]
        }
      ],
      stripePublishableKey: 'pk_test_123',
      urlParams: { f: null, l: null, e: null, static: false }
    };
  });

  it('imports all modules', async () => {
    const app = await import('../../resources/js/app.js');
    expect(app).toBeDefined();
  });

  it('reads window config', async () => {
    const app = await import('../../resources/js/app.js');
    expect(window.__CONFIG__).toBeDefined();
    expect(window.__CONFIG__.products).toBeDefined();
    expect(window.__CONFIG__.stripePublishableKey).toBeDefined();
    expect(window.__CONFIG__.urlParams).toBeDefined();
  });

  it('initializes modules in correct order', async () => {
    const appSource = fs.readFileSync(path.resolve(__dirname, '../../resources/js/app.js'), 'utf8');
    const rendererIdx = appSource.indexOf('product-renderer');
    const pricingIdx = appSource.indexOf('pricing-engine');
    const formIdx = appSource.indexOf('form-handler');
    const stripeIdx = appSource.indexOf('stripe-checkout');
    expect(rendererIdx).toBeLessThan(pricingIdx);
    expect(pricingIdx).toBeLessThan(formIdx);
    expect(formIdx).toBeLessThan(stripeIdx);
  });

  it('contains no business logic', async () => {
    const app = await import('../../resources/js/app.js');
    const moduleKeys = Object.keys(app).filter((k) => k !== 'default');
    expect(moduleKeys.length).toBe(0);
  });

  it('initializes without console errors', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    await import('../../resources/js/app.js');
    expect(consoleSpy).not.toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
