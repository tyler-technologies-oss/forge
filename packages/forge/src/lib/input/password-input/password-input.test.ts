import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import type { PasswordInputComponent } from './password-input.js';

import './password-input.js';

const setup = async (
  template = html`<forge-password-input label="Password"></forge-password-input>`
): Promise<{ screen: ReturnType<typeof render>; el: PasswordInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-password-input') as PasswordInputComponent;
  await el.updateComplete;
  return { screen, el };
};

const getControl = (el: PasswordInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getToggle = (el: PasswordInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('forge-icon-button') ?? null;

describe('PasswordInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-password-input') as PasswordInputComponent;
    expect(el.value).toBe('');
    expect(el.showPassword).toBe(false);
    expect(el.noToggle).toBe(false);
    expect(el.minLength).toBeNull();
    expect(el.maxLength).toBeNull();
    expect(el.pattern).toBe('');
  });

  it('should mask the value by default', async () => {
    const { el } = await setup();
    expect(getControl(el).type).toBe('password');
  });

  it('should show the value as text when show-password is set', async () => {
    const { el } = await setup(html`<forge-password-input label="Password" show-password></forge-password-input>`);
    expect(getControl(el).type).toBe('text');
  });

  it('should update value and dispatch change when the user types', async () => {
    const { el } = await setup();
    const changeSpy = vi.fn();
    el.addEventListener('change', changeSpy);

    await userEvent.type(getControl(el), 'secret');
    await userEvent.tab();

    expect(el.value).toBe('secret');
    expect(changeSpy).toHaveBeenCalledTimes(1);
  });

  it('should show the password when the toggle is clicked', async () => {
    const { screen, el } = await setup();

    await screen.getByRole('button', { name: 'Show password' }).click();
    await el.updateComplete;

    expect(el.showPassword).toBe(true);
    expect(getControl(el).type).toBe('text');
  });

  it('should hide the password when the toggle is clicked again', async () => {
    const { screen, el } = await setup(html`<forge-password-input label="Password" show-password></forge-password-input>`);

    await screen.getByRole('button', { name: 'Show password' }).click();
    await el.updateComplete;

    expect(el.showPassword).toBe(false);
    expect(getControl(el).type).toBe('password');
  });

  it('should expose the toggle state to assistive technology', async () => {
    const { screen, el } = await setup();
    const toggle = screen.getByRole('button', { name: 'Show password' });
    await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');

    el.showPassword = true;
    await el.updateComplete;

    await expect.element(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('should preserve the value when toggling visibility', async () => {
    const { screen, el } = await setup(html`<forge-password-input label="Password" value="secret"></forge-password-input>`);

    await screen.getByRole('button', { name: 'Show password' }).click();
    await el.updateComplete;

    expect(getControl(el).value).toBe('secret');
    expect(el.value).toBe('secret');
  });

  it('should not render the toggle when no-toggle is set', async () => {
    const { el } = await setup(html`<forge-password-input label="Password" no-toggle></forge-password-input>`);
    expect(getToggle(el)).toBeNull();
  });

  it('should disable the toggle when disabled', async () => {
    const { el } = await setup(html`<forge-password-input label="Password" disabled></forge-password-input>`);
    expect(getToggle(el)?.hasAttribute('disabled')).toBe(true);
  });

  it('should apply length and pattern constraints', async () => {
    const { el } = await setup(html`<forge-password-input label="Password" minlength="8" maxlength="20" pattern="[A-Za-z0-9]+"></forge-password-input>`);
    const control = getControl(el);
    expect(control.getAttribute('minlength')).toBe('8');
    expect(control.getAttribute('maxlength')).toBe('20');
    expect(control.getAttribute('pattern')).toBe('[A-Za-z0-9]+');
  });

  it('should be invalid when the value is shorter than minlength', async () => {
    const { el } = await setup(html`<forge-password-input label="Password" minlength="8"></forge-password-input>`);
    await userEvent.type(getControl(el), 'short');
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.tooShort).toBe(true);
  });

  it('should be invalid when required and empty', async () => {
    const { el } = await setup(html`<forge-password-input label="Password" required></forge-password-input>`);
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
  });

  it('should submit the value with the form', async () => {
    const screen = render(html`<form><forge-password-input name="password" value="secret"></forge-password-input></form>`);
    const form = screen.container.querySelector('form') as HTMLFormElement;
    await (screen.container.querySelector('forge-password-input') as PasswordInputComponent).updateComplete;
    expect(new FormData(form).get('password')).toBe('secret');
  });

  it('should reset the value when the form is reset', async () => {
    const screen = render(html`<form><forge-password-input name="password" value="initial"></forge-password-input></form>`);
    const form = screen.container.querySelector('form') as HTMLFormElement;
    const el = screen.container.querySelector('forge-password-input') as PasswordInputComponent;
    await el.updateComplete;

    el.value = 'changed';
    form.reset();
    await el.updateComplete;

    expect(el.value).toBe('initial');
  });
});
