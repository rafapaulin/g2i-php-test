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

describe('ProductRenderer', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <section id="medication-tabs"></section>
      <section id="product-cards"></section>
      <section id="plan-options"></section>
    `;
  });

  it('renders medication type tabs from config', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    const tabs = document.querySelectorAll('#medication-tabs button[data-type]');
    expect(tabs.length).toBe(2);
    expect(tabs[0].dataset.type).toBe('injection');
    expect(tabs[1].dataset.type).toBe('tablets');
  });

  it('sets injection tab as active by default', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    const activeTab = document.querySelector('#medication-tabs button.active');
    expect(activeTab).not.toBeNull();
    expect(activeTab.dataset.type).toBe('injection');
  });

  it('renders product cards for active medication type', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    const cards = document.querySelectorAll('#product-cards .product-card');
    expect(cards.length).toBe(2);
    expect(cards[0].dataset.productId).toBe('p_1');
    expect(cards[1].dataset.productId).toBe('p_2');
  });

  it('selects first product card by default', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    const selected = document.querySelector('#product-cards .product-card.selected');
    expect(selected).not.toBeNull();
    expect(selected.dataset.productId).toBe('p_1');
  });

  it('renders plan radio buttons for selected product', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    const radios = document.querySelectorAll('#plan-options input[type="radio"][name="plan"]');
    expect(radios.length).toBe(2);
    expect(radios[0].value).toBe('plan_tirz_inj_m2m');
    expect(radios[1].value).toBe('plan_tirz_inj_3mo');
  });

  it('checks first plan radio by default', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    const checked = document.querySelector('#plan-options input[type="radio"][name="plan"]:checked');
    expect(checked).not.toBeNull();
    expect(checked.value).toBe('plan_tirz_inj_m2m');
  });

  it('dispatches medication:change on tab click', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    let dispatched = null;
    document.addEventListener('medication:change', (e) => { dispatched = e.detail; });
    const tabletsTab = document.querySelector('#medication-tabs button[data-type="tablets"]');
    tabletsTab.click();
    expect(dispatched).not.toBeNull();
    expect(dispatched.type).toBe('tablets');
    expect(dispatched.label).toBe('Tablets');
  });

  it('dispatches product:change on card click', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    let dispatched = null;
    document.addEventListener('product:change', (e) => { dispatched = e.detail; });
    const secondCard = document.querySelector('#product-cards .product-card[data-product-id="p_2"]');
    secondCard.click();
    expect(dispatched).not.toBeNull();
    expect(dispatched.productId).toBe('p_2');
    expect(dispatched.product.productId).toBe('p_2');
  });

  it('dispatches plan:change on radio change', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    let dispatched = null;
    document.addEventListener('plan:change', (e) => { dispatched = e.detail; });
    const radio = document.querySelector('#plan-options input[type="radio"][name="plan"]');
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
    expect(dispatched).not.toBeNull();
    expect(dispatched.planId).toBe('plan_tirz_inj_m2m');
    expect(dispatched.plan.planId).toBe('plan_tirz_inj_m2m');
  });

  it('re-renders products when medication type changes', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    const tabletsTab = document.querySelector('#medication-tabs button[data-type="tablets"]');
    tabletsTab.click();
    const cards = document.querySelectorAll('#product-cards .product-card');
    expect(cards.length).toBe(2);
    expect(cards[0].dataset.productId).toBe('p_3');
    expect(cards[1].dataset.productId).toBe('p_4');
  });

  it('does not trigger page reload on interactions', async () => {
    const { initProductRenderer } = await import('../../resources/js/product-renderer.js');
    initProductRenderer(mockProducts, { f: null, l: null, e: null, static: false });
    const tabs = document.querySelectorAll('#medication-tabs button');
    tabs.forEach((tab) => {
      expect(tab.getAttribute('href')).toBeNull();
      expect(tab.tagName).not.toBe('A');
    });
    const cards = document.querySelectorAll('#product-cards .product-card');
    cards.forEach((card) => {
      expect(card.getAttribute('href')).toBeNull();
      expect(card.tagName).not.toBe('A');
    });
  });
});
