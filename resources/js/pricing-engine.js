export function initPricingEngine(config, urlParams) {
  const products = config.products;
  const isStatic = urlParams.static;
  const allCouponIds = [];

  products.forEach(p => {
    p.plans.forEach(plan => {
      if (plan.coupon_id) allCouponIds.push(plan.coupon_id);
      if (plan.static_coupon_id) allCouponIds.push(plan.static_coupon_id);
    });
  });

  const pricingDisplay = document.getElementById('pricing-display');
  const couponSection = document.getElementById('coupon-section');

  let currentPlan = null;
  let currentCouponId = null;

  function renderCouponSection() {
    couponSection.innerHTML = '';
    const input = document.createElement('input');
    input.id = 'coupon-input';
    input.type = 'text';
    input.placeholder = 'Coupon code';
    input.classList.add('border', 'border-gray-300', 'rounded-lg', 'px-3', 'py-2', 'text-sm', 'focus:outline-none', 'focus:ring-2', 'focus:ring-blue-500', 'focus:border-transparent', 'disabled:bg-gray-100', 'disabled:cursor-not-allowed');
    const applyBtn = document.createElement('button');
    applyBtn.id = 'coupon-apply';
    applyBtn.textContent = 'Apply';
    applyBtn.classList.add('px-4', 'py-2', 'bg-gray-600', 'hover:bg-gray-700', 'disabled:bg-gray-300', 'text-white', 'text-sm', 'font-medium', 'rounded-lg', 'transition-colors', 'duration-200');
    const errorEl = document.createElement('div');
    errorEl.id = 'coupon-error';
    errorEl.classList.add('hidden', 'text-red-600', 'text-sm', 'mt-1');
    const appliedEl = document.createElement('div');
    appliedEl.id = 'coupon-applied';
    appliedEl.classList.add('text-green-600', 'text-sm', 'mt-1');
    couponSection.appendChild(input);
    couponSection.appendChild(applyBtn);
    couponSection.appendChild(errorEl);
    couponSection.appendChild(appliedEl);

    applyBtn.addEventListener('click', () => {
      const code = input.value.trim();
      if (allCouponIds.includes(code)) {
        currentCouponId = code;
        errorEl.classList.add('hidden');
        appliedEl.textContent = 'Coupon applied';
        document.dispatchEvent(new CustomEvent('coupon:applied', {
          detail: { couponId: code }
        }));
      } else {
        errorEl.classList.remove('hidden');
        errorEl.textContent = 'Invalid coupon code';
        appliedEl.textContent = '';
        currentCouponId = null;
        document.dispatchEvent(new CustomEvent('coupon:invalid', {
          detail: { message: 'Invalid coupon code' }
        }));
      }
    });
  }

  function updatePrice(plan) {
    currentPlan = plan;
    pricingDisplay.innerHTML = '';
    let displayPrice;
    let strikethroughPrice = null;

    if (isStatic) {
      if (plan.staticPrice !== null) {
        displayPrice = plan.staticPrice;
        if (plan.discountedPrice !== null) {
          strikethroughPrice = null;
        }
      } else if (plan.discountedPrice !== null) {
        displayPrice = plan.discountedPrice;
      } else {
        displayPrice = plan.totalPrice;
      }
    } else {
      if (plan.discountedPrice !== null) {
        displayPrice = plan.discountedPrice;
        strikethroughPrice = plan.totalPrice;
      } else {
        displayPrice = plan.totalPrice;
      }
    }

    if (strikethroughPrice !== null) {
      const s = document.createElement('s');
      s.classList.add('line-through', 'text-gray-400', 'mr-2');
      s.textContent = '$' + strikethroughPrice;
      pricingDisplay.appendChild(s);
      pricingDisplay.appendChild(document.createTextNode(' '));
    }

    const priceSpan = document.createElement('span');
    priceSpan.classList.add('text-blue-600');
    priceSpan.textContent = '$' + displayPrice;
    pricingDisplay.appendChild(priceSpan);
  }

  function updateCoupon(plan) {
    const couponInput = document.getElementById('coupon-input');
    const applyBtn = document.getElementById('coupon-apply');
    const errorEl = document.getElementById('coupon-error');
    const appliedEl = document.getElementById('coupon-applied');

    if (isStatic) {
      const couponId = plan.static_coupon_id || plan.coupon_id || '';
      couponInput.value = couponId;
      couponInput.disabled = true;
      applyBtn.disabled = true;
      errorEl.classList.add('hidden');
      appliedEl.textContent = '';
      currentCouponId = couponId || null;
    } else {
      const couponId = plan.coupon_id || '';
      couponInput.value = couponId;
      couponInput.disabled = false;
      applyBtn.disabled = false;
      errorEl.classList.add('hidden');
      appliedEl.textContent = '';
      currentCouponId = couponId || null;
    }
  }

  renderCouponSection();
  document.addEventListener('plan:change', (e) => {
    const { plan } = e.detail;
    updatePrice(plan);
    updateCoupon(plan);
  });
  const firstProduct = products[0];
  if (firstProduct && firstProduct.plans && firstProduct.plans.length > 0) {
    const initialPlan = firstProduct.plans[0];
    updatePrice(initialPlan);
    updateCoupon(initialPlan);
  }
}
