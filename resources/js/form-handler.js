const US_STATES = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'DC', label: 'District of Columbia' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' }
];

let formContainer = null;

export function initFormHandler(urlParams) {
  formContainer = document.getElementById('user-form');
  formContainer.innerHTML = '';

  const fields = [
    { name: 'first_name', type: 'text', label: 'First Name' },
    { name: 'last_name', type: 'text', label: 'Last Name' },
    { name: 'email', type: 'email', label: 'Email' },
    { name: 'street', type: 'text', label: 'Street Address' },
    { name: 'city', type: 'text', label: 'City' },
    { name: 'zip', type: 'text', label: 'ZIP Code' }
  ];

  const prefilled = {
    first_name: urlParams.f || null,
    last_name: urlParams.l || null,
    email: urlParams.e || null
  };

  fields.forEach(field => {
    const wrapper = document.createElement('div');
    if (field.name === 'street' || field.name === 'zip') {
      wrapper.classList.add('sm:col-span-1');
    } else {
      wrapper.classList.add('sm:col-span-1');
    }
    const input = document.createElement('input');
    input.type = field.type;
    input.name = field.name;
    input.id = field.name.replace(/_/g, '-');
    input.placeholder = field.label;
    input.classList.add('w-full', 'border', 'border-gray-300', 'rounded-lg', 'px-3', 'py-2', 'text-sm', 'focus:outline-none', 'focus:ring-2', 'focus:ring-blue-500', 'focus:border-transparent', 'read-only:bg-gray-100', 'read-only:cursor-not-allowed');
    if (prefilled[field.name]) {
      input.value = prefilled[field.name];
      input.readOnly = true;
    }
    wrapper.appendChild(input);
    formContainer.appendChild(wrapper);
  });

  const stateWrapper = document.createElement('div');
  const stateSelect = document.createElement('select');
  const defaultOpt = document.createElement('option');
  stateSelect.name = 'state';
  stateSelect.id = 'state';
  stateSelect.classList.add('w-full', 'border', 'border-gray-300', 'rounded-lg', 'px-3', 'py-2', 'text-sm', 'focus:outline-none', 'focus:ring-2', 'focus:ring-blue-500', 'focus:border-transparent');
  defaultOpt.textContent = 'Select State';
  stateSelect.appendChild(defaultOpt);
  US_STATES.forEach(state => {
    const opt = document.createElement('option');
    opt.value = state.value;
    opt.textContent = state.label;
    stateSelect.appendChild(opt);
  });
  stateWrapper.appendChild(stateSelect);
  formContainer.appendChild(stateWrapper);
}

export function getFormData() {
  const getValue = (name) => {
    const el = formContainer.querySelector(`[name="${name}"]`);
    return el ? el.value.trim() : '';
  };

  const data = {
    first_name: getValue('first_name'),
    last_name: getValue('last_name'),
    email: getValue('email'),
    street: getValue('street'),
    city: getValue('city'),
    state: getValue('state'),
    zip: getValue('zip')
  };

  const errors = {};
  const required = ['first_name', 'last_name', 'email', 'street', 'city', 'state', 'zip'];

  required.forEach(field => {
    if (!data[field]) {
      errors[field] = true;
    }
  });

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = true;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, data };
}
