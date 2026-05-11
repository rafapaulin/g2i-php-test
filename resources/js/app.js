import { initProductRenderer } from './product-renderer.js';
import { initPricingEngine } from './pricing-engine.js';
import { initFormHandler, getFormData } from './form-handler.js';
import { initStripeCheckout } from './stripe-checkout.js';

const config = window.__CONFIG__;
const urlParams = config.urlParams;

initProductRenderer(config, urlParams);
initPricingEngine(config, urlParams);
initFormHandler(urlParams);
initStripeCheckout(getFormData, null, null, null);

const firstProduct = config.products[0];
if (firstProduct) {
  document.dispatchEvent(new CustomEvent('product:change', { detail: { productId: firstProduct.productId, product: firstProduct } }));
  if (firstProduct.plans[0]) {
    document.dispatchEvent(new CustomEvent('plan:change', { detail: { planId: firstProduct.plans[0].planId, plan: firstProduct.plans[0] } }));
  }
}
