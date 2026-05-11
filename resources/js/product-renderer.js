export function initProductRenderer(config, urlParams) {
  const products = config.products;
  const tabsContainer = document.getElementById('medication-tabs');
  const cardsContainer = document.getElementById('product-cards');
  const plansContainer = document.getElementById('plan-options');
  const types = [...new Set(products.map(p => p.medication_type))];
  const typeLabels = { injection: 'Injection', tablets: 'Tablets' };
  let activeType = types[0];
  let selectedProductId = null;

  function renderTabs() {
    tabsContainer.innerHTML = '';
    types.forEach(type => {
      const btn = document.createElement('button');
      btn.dataset.type = type;
      btn.textContent = typeLabels[type] || type.charAt(0).toUpperCase() + type.slice(1);
      btn.classList.add('px-4', 'py-2', 'rounded-lg', 'font-medium', 'text-sm', 'transition-colors', 'duration-200');
      if (type === activeType) {
        btn.classList.add('active', 'bg-blue-600', 'text-white');
      } else {
        btn.classList.add('bg-gray-200', 'text-gray-700', 'hover:bg-gray-300');
      }
      btn.addEventListener('click', () => {
        activeType = type;
        renderTabs();
        renderProducts();
        document.dispatchEvent(new CustomEvent('medication:change', {
          detail: { type, label: typeLabels[type] || type.charAt(0).toUpperCase() + type.slice(1) }
        }));
      });
      tabsContainer.appendChild(btn);
    });
  }

  function renderProducts() {
    cardsContainer.innerHTML = '';
    const filtered = products.filter(p => p.medication_type === activeType);
    filtered.forEach((product, index) => {
      const card = document.createElement('div');
      card.classList.add('product-card', 'p-4', 'rounded-lg', 'border-2', 'cursor-pointer', 'transition-all', 'duration-200', 'hover:shadow-md');
      card.dataset.productId = product.productId;
      card.textContent = product.productTitle;
      if (index === 0) {
        card.classList.add('selected', 'border-blue-600', 'bg-blue-50');
        selectedProductId = product.productId;
      } else {
        card.classList.add('border-gray-200', 'bg-white');
      }
      card.addEventListener('click', () => {
        cardsContainer.querySelectorAll('.product-card').forEach(c => {
          c.classList.remove('selected', 'border-blue-600', 'bg-blue-50');
          c.classList.add('border-gray-200', 'bg-white');
        });
        card.classList.remove('border-gray-200', 'bg-white');
        card.classList.add('selected', 'border-blue-600', 'bg-blue-50');
        selectedProductId = product.productId;
        renderPlans(product);
        document.dispatchEvent(new CustomEvent('product:change', {
          detail: { productId: product.productId, product }
        }));
      });
      cardsContainer.appendChild(card);
    });
    if (filtered.length > 0) {
      renderPlans(filtered[0]);
    }
  }

  function renderPlans(product) {
    plansContainer.innerHTML = '';
    product.plans.forEach((plan, index) => {
      const label = document.createElement('label');
      label.classList.add('flex', 'items-center', 'gap-2', 'px-4', 'py-2', 'rounded-lg', 'border', 'border-gray-200', 'bg-white', 'cursor-pointer', 'hover:bg-gray-50', 'transition-colors', 'duration-200');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'plan';
      radio.value = plan.planId;
      radio.classList.add('accent-blue-600');
      if (index === 0) {
        radio.checked = true;
      }
      radio.addEventListener('change', () => {
        document.dispatchEvent(new CustomEvent('plan:change', {
          detail: { planId: plan.planId, plan }
        }));
      });
      label.appendChild(radio);
      label.appendChild(document.createTextNode(' ' + plan.label));
      plansContainer.appendChild(label);
    });
    if (product.plans.length > 0) {
      const firstPlan = product.plans[0];
      document.dispatchEvent(new CustomEvent('plan:change', {
        detail: { planId: firstPlan.planId, plan: firstPlan }
      }));
    }
  }

  renderTabs();
  renderProducts();
}
