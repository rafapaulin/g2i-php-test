import { describe, it, expect, beforeEach } from 'vitest';

const mockProducts = {
  products: [
    {
      productId: 'p_1',
      productTitle: 'Tirzepatide Injection',
      productSlug: 'tirzepatide-injection',
      medication_type: 'injection',
      plans: [
        {
          planId: 'plan_tirz_inj_m2m',
          label: 'Month-to-Month',
          priceId: 'price_test_tirz_inj_m2m',
          totalPrice: 399,
          discountedPrice: 197,
          staticPrice: 279,
          coupon_id: 'cpn_test_tirz_default',
          static_coupon_id: 'cpn_test_tirz_static'
        },
        {
          planId: 'plan_tirz_inj_3mo',
          label: '3-Month Plan',
          priceId: 'price_test_tirz_inj_3mo',
          totalPrice: 1099,
          discountedPrice: 547,
          staticPrice: 799,
          coupon_id: 'cpn_test_tirz_3mo_default',
          static_coupon_id: 'cpn_test_tirz_3mo_static'
        }
      ]
    },
    {
      productId: 'p_2',
      productTitle: 'Semaglutide Injection',
      productSlug: 'semaglutide-injection',
      medication_type: 'injection',
      plans: [
        {
          planId: 'plan_sema_inj_m2m',
          label: 'Month-to-Month',
          priceId: 'price_test_sema_inj_m2m',
          totalPrice: 299,
          discountedPrice: 167,
          staticPrice: 229,
          coupon_id: 'cpn_test_sema_default',
          static_coupon_id: 'cpn_test_sema_static'
        },
        {
          planId: 'plan_sema_inj_3mo',
          label: '3-Month Plan',
          priceId: 'price_test_sema_inj_3mo',
          totalPrice: 799,
          discountedPrice: 447,
          staticPrice: 599,
          coupon_id: 'cpn_test_sema_3mo_default',
          static_coupon_id: 'cpn_test_sema_3mo_static'
        }
      ]
    },
    {
      productId: 'p_3',
      productTitle: 'Tirzepatide Tablets',
      productSlug: 'tirzepatide-tablets',
      medication_type: 'tablets',
      plans: [
        {
          planId: 'plan_tirz_tab_m2m',
          label: 'Month-to-Month',
          priceId: 'price_test_tirz_tab_m2m',
          totalPrice: 399,
          discountedPrice: 297,
          staticPrice: null,
          coupon_id: 'cpn_test_tirz_tab_default',
          static_coupon_id: null
        },
        {
          planId: 'plan_tirz_tab_3mo',
          label: '3-Month Plan',
          priceId: 'price_test_tirz_tab_3mo',
          totalPrice: 1099,
          discountedPrice: 797,
          staticPrice: null,
          coupon_id: 'cpn_test_tirz_tab_3mo_default',
          static_coupon_id: null
        }
      ]
    },
    {
      productId: 'p_4',
      productTitle: 'Semaglutide Tablets',
      productSlug: 'semaglutide-tablets',
      medication_type: 'tablets',
      plans: [
        {
          planId: 'plan_sema_tab_m2m',
          label: 'Month-to-Month',
          priceId: 'price_test_sema_tab_m2m',
          totalPrice: 299,
          discountedPrice: 267,
          staticPrice: null,
          coupon_id: 'cpn_test_sema_tab_default',
          static_coupon_id: null
        },
        {
          planId: 'plan_sema_tab_3mo',
          label: '3-Month Plan',
          priceId: 'price_test_sema_tab_3mo',
          totalPrice: 799,
          discountedPrice: 597,
          staticPrice: null,
          coupon_id: 'cpn_test_sema_tab_3mo_default',
          static_coupon_id: null
        }
      ]
    }
  ]
};

describe('PricingEngine', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <section id="pricing-display"></section>
      <section id="coupon-section"></section>
    `;
  });

  it('displays base price with strikethrough when discounted', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = mockProducts.products[0].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: false });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    const display = document.getElementById('pricing-display');
    expect(display.textContent).toContain('399');
    const strikethrough = display.querySelector('s, .line-through');
    expect(strikethrough).not.toBeNull();
    expect(strikethrough.textContent).toContain('399');
  });

  it('displays current price as discounted price', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = mockProducts.products[0].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: false });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    const display = document.getElementById('pricing-display');
    expect(display.textContent).toContain('197');
  });

  it('displays total price without strikethrough when no discount', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = { planId: 'plan_no_discount', label: 'Monthly', priceId: 'price_x', totalPrice: 399, discountedPrice: null, staticPrice: null, coupon_id: null, static_coupon_id: null };
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: false });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    const display = document.getElementById('pricing-display');
    const strikethrough = display.querySelector('s, .line-through');
    expect(strikethrough).toBeNull();
    expect(display.textContent).toContain('399');
  });

  it('uses static price in static mode', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = mockProducts.products[0].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: true });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    const display = document.getElementById('pricing-display');
    expect(display.textContent).toContain('279');
  });

  it('falls back to discounted when static price null', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = mockProducts.products[2].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: true });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    const display = document.getElementById('pricing-display');
    expect(display.textContent).toContain('297');
  });

  it('falls back to total when both null in static', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = { planId: 'plan_both_null', label: 'Monthly', priceId: 'price_x', totalPrice: 399, discountedPrice: null, staticPrice: null, coupon_id: null, static_coupon_id: null };
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: true });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    const display = document.getElementById('pricing-display');
    expect(display.textContent).toContain('399');
    const strikethrough = display.querySelector('s, .line-through');
    expect(strikethrough).toBeNull();
  });

  it('auto applies static coupon id in static mode', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = mockProducts.products[0].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: true });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    const couponInput = document.getElementById('coupon-input');
    expect(couponInput.value).toBe('cpn_test_tirz_static');
  });

  it('falls back to coupon id when static coupon null', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = { planId: 'plan_no_static_cpn', label: 'Monthly', priceId: 'price_x', totalPrice: 399, discountedPrice: 197, staticPrice: 279, coupon_id: 'cpn_test_tirz_default', static_coupon_id: null };
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: true });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    const couponInput = document.getElementById('coupon-input');
    expect(couponInput.value).toBe('cpn_test_tirz_default');
  });

  it('disables coupon input in static mode', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = mockProducts.products[0].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: true });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    const couponInput = document.getElementById('coupon-input');
    const applyBtn = document.getElementById('coupon-apply');
    expect(couponInput.disabled).toBe(true);
    expect(applyBtn.disabled).toBe(true);
  });

  it('applies valid manual coupon and dispatches event', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = mockProducts.products[0].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: false });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    let dispatched = null;
    document.addEventListener('coupon:applied', (e) => { dispatched = e.detail; });
    const couponInput = document.getElementById('coupon-input');
    couponInput.value = 'cpn_test_tirz_default';
    const applyBtn = document.getElementById('coupon-apply');
    applyBtn.click();
    expect(dispatched).not.toBeNull();
    expect(dispatched.couponId).toBe('cpn_test_tirz_default');
  });

  it('shows error for invalid coupon', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = mockProducts.products[0].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: false });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    let dispatched = null;
    document.addEventListener('coupon:invalid', (e) => { dispatched = e.detail; });
    const couponInput = document.getElementById('coupon-input');
    couponInput.value = 'INVALID_COUPON';
    const applyBtn = document.getElementById('coupon-apply');
    applyBtn.click();
    const errorEl = document.getElementById('coupon-error');
    expect(errorEl.classList.contains('hidden')).toBe(false);
    expect(dispatched).not.toBeNull();
    expect(dispatched.message).toBeDefined();
  });

  it('clears manual coupon on plan change', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan1 = mockProducts.products[0].plans[0];
    const plan2 = mockProducts.products[1].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: false });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan1.planId, plan: plan1 } }));
    const couponInput = document.getElementById('coupon-input');
    couponInput.value = 'cpn_test_tirz_default';
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan2.planId, plan: plan2 } }));
    expect(couponInput.value).toBe('cpn_test_sema_default');
  });

  it('does not re-enable input on plan change in static', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan1 = mockProducts.products[0].plans[0];
    const plan2 = mockProducts.products[1].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: true });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan1.planId, plan: plan1 } }));
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan2.planId, plan: plan2 } }));
    const couponInput = document.getElementById('coupon-input');
    expect(couponInput.disabled).toBe(true);
  });

  it('updates price without page reload', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan1 = mockProducts.products[0].plans[0];
    const plan2 = mockProducts.products[1].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: false });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan1.planId, plan: plan1 } }));
    const display = document.getElementById('pricing-display');
    expect(display.textContent).toContain('197');
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan2.planId, plan: plan2 } }));
    expect(display.textContent).toContain('167');
  });

  it('validates coupon against config coupon IDs', async () => {
    const { initPricingEngine } = await import('../../resources/js/pricing-engine.js');
    const plan = mockProducts.products[0].plans[0];
    initPricingEngine(mockProducts, { f: null, l: null, e: null, static: false });
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: plan.planId, plan } }));
    let validDispatched = null;
    let invalidDispatched = null;
    document.addEventListener('coupon:applied', (e) => { validDispatched = e.detail; });
    document.addEventListener('coupon:invalid', (e) => { invalidDispatched = e.detail; });
    const couponInput = document.getElementById('coupon-input');
    const applyBtn = document.getElementById('coupon-apply');
    couponInput.value = 'cpn_test_sema_static';
    applyBtn.click();
    expect(validDispatched).not.toBeNull();
    expect(validDispatched.couponId).toBe('cpn_test_sema_static');
    validDispatched = null;
    invalidDispatched = null;
    couponInput.value = 'not_a_real_coupon';
    applyBtn.click();
    expect(invalidDispatched).not.toBeNull();
  });
});
