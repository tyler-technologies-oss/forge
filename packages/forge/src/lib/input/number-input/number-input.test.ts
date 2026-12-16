import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import type { NumberInputComponent } from './number-input.js';

import './number-input.js';

const setup = async (
  template = html`<forge-number-input label="Quantity"></forge-number-input>`
): Promise<{ screen: ReturnType<typeof render>; el: NumberInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-number-input') as NumberInputComponent;
  await el.updateComplete;
  return { screen, el };
};

describe('NumberInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-number-input') as NumberInputComponent;
    expect(el.value).toBe('');
    expect(el.min).toBeNull();
    expect(el.max).toBeNull();
    expect(el.step).toBeNull();
    expect(el.valueAsNumber).toBeNaN();
  });

  it('should render a spin button labelled by its label', async () => {
    const { screen } = await setup();
    await expect.element(screen.getByRole('spinbutton', { name: 'Quantity' })).toBeVisible();
  });

  it('should update value and dispatch events when the user types', async () => {
    const { screen, el } = await setup();
    const changeSpy = vi.fn();
    el.addEventListener('change', changeSpy);

    await userEvent.type(screen.getByRole('spinbutton'), '42');
    await userEvent.tab();

    expect(el.value).toBe('42');
    expect(el.valueAsNumber).toBe(42);
    expect(changeSpy).toHaveBeenCalledTimes(1);
  });

  it('should set the value from valueAsNumber', async () => {
    const { screen, el } = await setup(html`<forge-number-input step="any"></forge-number-input>`);
    el.valueAsNumber = 3.5;
    await el.updateComplete;
    expect(el.value).toBe('3.5');
    await expect.element(screen.getByRole('spinbutton')).toHaveValue('3.5');

    el.valueAsNumber = NaN;
    expect(el.value).toBe('');
  });

  it('should parse min, max, and step from attributes', async () => {
    const { el } = await setup(html`<forge-number-input min="1" max="9" step="0.5"></forge-number-input>`);
    expect(el.min).toBe(1);
    expect(el.max).toBe(9);
    expect(el.step).toBe(0.5);
  });

  it('should accept "any" as the step', async () => {
    const { el } = await setup(html`<forge-number-input step="any" value="1.234"></forge-number-input>`);
    expect(el.step).toBe('any');
    expect(el.validity.stepMismatch).toBe(false);
  });

  it('should validate min and max', async () => {
    const { el } = await setup(html`<forge-number-input min="0" max="10" value="42"></forge-number-input>`);
    expect(el.validity.rangeOverflow).toBe(true);

    el.valueAsNumber = -1;
    await el.updateComplete;
    expect(el.validity.rangeUnderflow).toBe(true);

    el.valueAsNumber = 5;
    await el.updateComplete;
    expect(el.validity.valid).toBe(true);
  });

  it('should validate step', async () => {
    const { el } = await setup(html`<forge-number-input step="2" value="3"></forge-number-input>`);
    expect(el.validity.stepMismatch).toBe(true);
  });

  it('should be invalid when required and empty', async () => {
    const { el } = await setup(html`<forge-number-input required></forge-number-input>`);
    expect(el.validity.valueMissing).toBe(true);
  });

  it('should step up and down', async () => {
    const { el } = await setup(html`<forge-number-input value="5" step="5"></forge-number-input>`);
    el.stepUp();
    expect(el.valueAsNumber).toBe(10);
    el.stepDown(3);
    expect(el.valueAsNumber).toBe(-5);
  });

  it('should respect min and max when stepping', async () => {
    const { el } = await setup(html`<forge-number-input value="9" max="10"></forge-number-input>`);
    el.stepUp(5);
    expect(el.valueAsNumber).toBe(10);
  });

  it('should step with the keyboard', async () => {
    const { screen, el } = await setup(html`<forge-number-input value="1"></forge-number-input>`);
    el.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect.element(screen.getByRole('spinbutton')).toHaveValue('2');
    expect(el.valueAsNumber).toBe(2);
  });

  it('should step down with the arrow down key', async () => {
    const { el } = await setup(html`<forge-number-input value="5" step="2"></forge-number-input>`);
    el.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(el.valueAsNumber).toBe(3);
  });

  it('should not step with the keyboard when noSpinner is set', async () => {
    const { el } = await setup(html`<forge-number-input value="1" no-spinner></forge-number-input>`);
    el.focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(el.valueAsNumber).toBe(1);
  });

  it('should submit its value with the form', async () => {
    const screen = render(html`<form><forge-number-input name="age" value="30"></forge-number-input></form>`);
    const form = screen.container.querySelector('form') as HTMLFormElement;
    const el = form.querySelector('forge-number-input') as NumberInputComponent;
    await el.updateComplete;
    expect(new FormData(form).get('age')).toBe('30');
  });

  describe('input restrictions', () => {
    it('should reject characters that are not part of a number', async () => {
      const { screen, el } = await setup();
      await userEvent.type(screen.getByRole('spinbutton'), '1a2e3');
      expect(el.value).toBe('123');
    });

    it('should allow a leading minus sign when negative values are allowed', async () => {
      const { screen, el } = await setup();
      await userEvent.type(screen.getByRole('spinbutton'), '-5');
      expect(el.value).toBe('-5');
    });

    it('should reject a minus sign when min is not negative', async () => {
      const { screen, el } = await setup(html`<forge-number-input min="0"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '-5');
      expect(el.value).toBe('5');
    });

    it('should reject decimals when step is an integer', async () => {
      const { screen, el } = await setup();
      await userEvent.type(screen.getByRole('spinbutton'), '1.5');
      expect(el.value).toBe('15');
    });

    it('should limit decimal places to the precision of step', async () => {
      const { screen, el } = await setup(html`<forge-number-input step="0.01"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '1.2345');
      expect(el.value).toBe('1.23');
    });

    it('should allow any number of decimal places when step is "any"', async () => {
      const { screen, el } = await setup(html`<forge-number-input step="any"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '1.23456');
      expect(el.value).toBe('1.23456');
    });

    it('should limit decimal places to the precision of min', async () => {
      const { screen, el } = await setup(html`<forge-number-input min="0.5"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '1.55');
      expect(el.value).toBe('1.5');
    });

    it('should not allow typing a value above max', async () => {
      const { screen, el } = await setup(html`<forge-number-input max="10"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '42');
      expect(el.value).toBe('10');
    });

    it('should not allow typing a value below a negative min', async () => {
      const { screen, el } = await setup(html`<forge-number-input min="-5"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '-42');
      expect(el.value).toBe('-5');
    });

    it('should raise a value below min when the change is committed', async () => {
      const { screen, el } = await setup(html`<forge-number-input min="10"></forge-number-input>`);
      const changeSpy = vi.fn();
      el.addEventListener('change', event => changeSpy(el.value, event));

      await userEvent.type(screen.getByRole('spinbutton'), '3');
      expect(el.value).toBe('3');

      await userEvent.tab();
      expect(el.value).toBe('10');
      expect(changeSpy).toHaveBeenCalledTimes(1);
      expect(changeSpy.mock.calls[0][0]).toBe('10');
    });

    it('should apply the restrictions to values set programmatically', async () => {
      const { screen, el } = await setup(html`<forge-number-input max="10" step="0.1"></forge-number-input>`);
      el.value = '42';
      await el.updateComplete;
      expect(el.value).toBe('10');
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('10');

      el.value = 'abc';
      await el.updateComplete;
      expect(el.value).toBe('');

      el.value = '1.234';
      await el.updateComplete;
      expect(el.value).toBe('1.2');
    });

    it('should update the restrictions when min, max, or step change', async () => {
      const { screen, el } = await setup(html`<forge-number-input value="5"></forge-number-input>`);
      el.max = 3;
      await el.updateComplete;
      expect(el.value).toBe('3');

      el.step = 0.5;
      await el.updateComplete;
      await userEvent.clear(screen.getByRole('spinbutton'));
      await userEvent.type(screen.getByRole('spinbutton'), '1.25');
      expect(el.value).toBe('1.2');
    });
  });

  describe('clear button', () => {
    const getClear = (el: NumberInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="clear"]') ?? null;

    it('should not render the clear button by default', async () => {
      const { el } = await setup(html`<forge-number-input label="Quantity" value="5"></forge-number-input>`);
      expect(el.clear).toBe(false);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when there is no value', async () => {
      const { el } = await setup(html`<forge-number-input label="Quantity" clear></forge-number-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should render the clear button when clear is set and there is a value', async () => {
      const { el } = await setup(html`<forge-number-input label="Quantity" value="5" clear></forge-number-input>`);
      expect(getClear(el)).not.toBeNull();
    });

    it('should not render the clear button when disabled', async () => {
      const { el } = await setup(html`<forge-number-input label="Quantity" value="5" clear disabled></forge-number-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when readonly', async () => {
      const { el } = await setup(html`<forge-number-input label="Quantity" value="5" clear readonly></forge-number-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should remove the clear button when the input becomes disabled', async () => {
      const { el } = await setup(html`<forge-number-input label="Quantity" value="5" clear></forge-number-input>`);
      el.disabled = true;
      await el.updateComplete;
      expect(getClear(el)).toBeNull();
    });

    it('should clear the value, dispatch events, and focus the input when clicked', async () => {
      const { screen, el } = await setup(html`<forge-number-input label="Quantity" value="5" clear></forge-number-input>`);
      const inputSpy = vi.fn();
      const changeSpy = vi.fn();
      el.addEventListener('input', inputSpy);
      el.addEventListener('change', changeSpy);

      await screen.getByRole('button', { name: 'Clear' }).click();
      await el.updateComplete;

      expect(el.value).toBe('');
      expect(inputSpy).toHaveBeenCalledTimes(1);
      expect(changeSpy).toHaveBeenCalledTimes(1);
      expect(el.shadowRoot?.activeElement?.id).toBe('control');
      expect(getClear(el)).toBeNull();
    });
  });

  describe('autocomplete', () => {
    it('should forward autocomplete to the native input', async () => {
      const { el } = await setup(html`<forge-number-input label="Field" autocomplete="off"></forge-number-input>`);
      expect((el.shadowRoot?.querySelector('input') as HTMLInputElement).getAttribute('autocomplete')).toBe('off');
    });

    it('should not set autocomplete on the native input by default', async () => {
      const { el } = await setup();
      expect((el.shadowRoot?.querySelector('input') as HTMLInputElement).hasAttribute('autocomplete')).toBe(false);
    });
  });
});
