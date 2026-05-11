import { describe, it, expect, beforeEach } from 'vitest';

describe('FormHandler', () => {
  beforeEach(() => {
    document.body.innerHTML = `<section id="user-form"></section>`;
  });

  it('renders all form fields', async () => {
    const { initFormHandler } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: null, l: null, e: null, static: false });
    const form = document.getElementById('user-form');
    expect(form.querySelector('input[name="first_name"]')).not.toBeNull();
    expect(form.querySelector('input[name="last_name"]')).not.toBeNull();
    expect(form.querySelector('input[name="email"]')).not.toBeNull();
    expect(form.querySelector('input[name="street"]')).not.toBeNull();
    expect(form.querySelector('input[name="city"]')).not.toBeNull();
    expect(form.querySelector('select[name="state"]')).not.toBeNull();
    expect(form.querySelector('input[name="zip"]')).not.toBeNull();
  });

  it('renders state dropdown with all US states', async () => {
    const { initFormHandler } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: null, l: null, e: null, static: false });
    const stateSelect = document.querySelector('select[name="state"]');
    expect(stateSelect).not.toBeNull();
    const options = stateSelect.querySelectorAll('option[value]');
    expect(options.length).toBe(51);
  });

  it('state dropdown uses ISO codes as values', async () => {
    const { initFormHandler } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: null, l: null, e: null, static: false });
    const stateSelect = document.querySelector('select[name="state"]');
    const values = Array.from(stateSelect.querySelectorAll('option[value]')).map((o) => o.value);
    expect(values).toContain('AL');
    expect(values).toContain('TX');
    expect(values).toContain('WY');
    expect(values).toContain('DC');
    values.forEach((v) => {
      if (v) expect(v.length).toBe(2);
    });
  });

  it('prefills first name from url param', async () => {
    const { initFormHandler } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: 'John', l: null, e: null, static: false });
    const input = document.querySelector('input[name="first_name"]');
    expect(input.value).toBe('John');
  });

  it('prefills last name from url param', async () => {
    const { initFormHandler } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: null, l: 'Doe', e: null, static: false });
    const input = document.querySelector('input[name="last_name"]');
    expect(input.value).toBe('Doe');
  });

  it('prefills email from url param', async () => {
    const { initFormHandler } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: null, l: null, e: 'john@test.com', static: false });
    const input = document.querySelector('input[name="email"]');
    expect(input.value).toBe('john@test.com');
  });

  it('does not prefill without url params', async () => {
    const { initFormHandler } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: null, l: null, e: null, static: false });
    expect(document.querySelector('input[name="first_name"]').value).toBe('');
    expect(document.querySelector('input[name="last_name"]').value).toBe('');
    expect(document.querySelector('input[name="email"]').value).toBe('');
  });

  it('validates required fields on get form data', async () => {
    const { initFormHandler, getFormData } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: null, l: null, e: null, static: false });
    const result = getFormData();
    expect(result.valid).toBe(false);
    expect(result.errors).toBeDefined();
  });

  it('validates email format', async () => {
    const { initFormHandler, getFormData } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: 'John', l: 'Doe', e: 'not-an-email', static: false });
    document.querySelector('input[name="street"]').value = '123 Main St';
    document.querySelector('input[name="city"]').value = 'Austin';
    document.querySelector('select[name="state"]').value = 'TX';
    document.querySelector('input[name="zip"]').value = '78701';
    const result = getFormData();
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBeDefined();
  });

  it('returns form data object when valid', async () => {
    const { initFormHandler, getFormData } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: 'John', l: 'Doe', e: 'john@test.com', static: false });
    document.querySelector('input[name="street"]').value = '123 Main St';
    document.querySelector('input[name="city"]').value = 'Austin';
    document.querySelector('select[name="state"]').value = 'TX';
    document.querySelector('input[name="zip"]').value = '78701';
    const result = getFormData();
    expect(result.valid).toBe(true);
    expect(result.data.first_name).toBe('John');
    expect(result.data.last_name).toBe('Doe');
    expect(result.data.email).toBe('john@test.com');
    expect(result.data.street).toBe('123 Main St');
    expect(result.data.city).toBe('Austin');
    expect(result.data.state).toBe('TX');
    expect(result.data.zip).toBe('78701');
  });

  it('makes prefilled fields readonly when url params exist', async () => {
    const { initFormHandler } = await import('../../resources/js/form-handler.js');
    initFormHandler({ f: 'John', l: 'Doe', e: 'john@test.com', static: false });
    expect(document.querySelector('input[name="first_name"]').readOnly).toBe(true);
    expect(document.querySelector('input[name="last_name"]').readOnly).toBe(true);
    expect(document.querySelector('input[name="email"]').readOnly).toBe(true);
    expect(document.querySelector('input[name="street"]').readOnly).toBe(false);
  });
});
