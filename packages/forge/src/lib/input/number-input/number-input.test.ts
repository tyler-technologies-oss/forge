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
    expect(el.constrain).toBe(false);
    expect(el.fractionalDigits).toBeNull();
    expect(el.thousandsSeparator).toBe('');
    expect(el.padZeros).toBe(false);
    expect(el.trimZeros).toBe(false);
    expect(el.radix).toBe('.');
    expect(el.mapToRadix).toEqual(['.']);
    expect(el.autofix).toBe(true);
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
    const { el } = await setup(html`<forge-number-input step="2"></forge-number-input>`);
    el.valueAsNumber = 3;
    await el.updateComplete;
    expect(el.validity.stepMismatch).toBe(true);
  });

  it('should use min as the step base when validating step', async () => {
    const { el } = await setup(html`<forge-number-input min="1" step="2" value="4"></forge-number-input>`);
    expect(el.validity.stepMismatch).toBe(true);

    el.valueAsNumber = 5;
    await el.updateComplete;
    expect(el.validity.stepMismatch).toBe(false);
  });

  it('should use the value attribute as the step base when min is not set', async () => {
    const { el } = await setup(html`<forge-number-input step="2" value="1"></forge-number-input>`);
    expect(el.validity.stepMismatch).toBe(false);

    el.valueAsNumber = 4;
    await el.updateComplete;
    expect(el.validity.stepMismatch).toBe(true);

    el.valueAsNumber = 7;
    await el.updateComplete;
    expect(el.validity.stepMismatch).toBe(false);
  });

  it('should prefer min over the value attribute as the step base', async () => {
    const { el } = await setup(html`<forge-number-input min="0" step="2" value="1"></forge-number-input>`);
    expect(el.validity.stepMismatch).toBe(true);
  });

  it('should use zero as the step base when neither min nor the value attribute is set', async () => {
    const { el } = await setup(html`<forge-number-input step="2"></forge-number-input>`);
    el.valueAsNumber = 4;
    await el.updateComplete;
    expect(el.validity.stepMismatch).toBe(false);

    el.valueAsNumber = 3;
    await el.updateComplete;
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

  it('should round to the nearest allowed step before stepping', async () => {
    const { el } = await setup(html`<forge-number-input step="5"></forge-number-input>`);
    el.valueAsNumber = 7;
    el.stepUp();
    expect(el.valueAsNumber).toBe(10);

    el.valueAsNumber = 8;
    el.stepDown();
    expect(el.valueAsNumber).toBe(5);
  });

  it('should round to the nearest step from the step base when stepping', async () => {
    const { el } = await setup(html`<forge-number-input min="1" step="5"></forge-number-input>`);
    el.valueAsNumber = 7;
    el.stepUp();
    expect(el.valueAsNumber).toBe(11);
  });

  it('should not round the value when the step is any', async () => {
    const { el } = await setup(html`<forge-number-input step="any"></forge-number-input>`);
    el.valueAsNumber = 1.25;
    el.stepUp();
    expect(el.valueAsNumber).toBe(2.25);
  });

  it('should not introduce floating point noise when stepping by a decimal', async () => {
    const { el } = await setup(html`<forge-number-input step="0.1"></forge-number-input>`);
    el.stepUp(3);
    await el.updateComplete;
    expect(el.value).toBe('0.3');
    expect(el.validity.stepMismatch).toBe(false);

    el.stepUp(4);
    expect(el.value).toBe('0.7');
  });

  it('should not introduce floating point noise when the step is any', async () => {
    const { el } = await setup(html`<forge-number-input step="any"></forge-number-input>`);
    el.value = '0.7';
    await el.updateComplete;
    el.stepUp();
    expect(el.value).toBe('1.7');
  });

  it('should clamp to the largest allowed step at or below max', async () => {
    const { el } = await setup(html`<forge-number-input step="3" max="10"></forge-number-input>`);
    el.valueAsNumber = 6;
    el.stepUp(5);
    expect(el.valueAsNumber).toBe(9);
  });

  it('should clamp to the smallest allowed step at or above min', async () => {
    const { el } = await setup(html`<forge-number-input step="3" min="1"></forge-number-input>`);
    el.valueAsNumber = 5;
    el.stepDown(5);
    expect(el.valueAsNumber).toBe(1);
  });

  it('should not move the value in the wrong direction when the limit is between steps', async () => {
    const { el } = await setup(html`<forge-number-input step="3" max="10"></forge-number-input>`);
    el.valueAsNumber = 10;
    const inputSpy = vi.fn();
    el.addEventListener('input', inputSpy);

    el.stepUp();

    expect(el.valueAsNumber).toBe(10);
    expect(inputSpy).not.toHaveBeenCalled();
  });

  it('should respect min and max when stepping', async () => {
    const { el } = await setup(html`<forge-number-input value="9" max="10"></forge-number-input>`);
    el.stepUp(5);
    expect(el.valueAsNumber).toBe(10);
  });

  it('should dispatch an input event when the step is applied', async () => {
    const { el } = await setup(html`<forge-number-input value="5"></forge-number-input>`);
    const inputSpy = vi.fn();
    el.addEventListener('input', inputSpy);

    el.stepUp();

    expect(inputSpy).toHaveBeenCalledTimes(1);
    expect(el.valueAsNumber).toBe(6);
  });

  it('should not dispatch an input event when the step does not change the value', async () => {
    const { el } = await setup(html`<forge-number-input value="10" max="10"></forge-number-input>`);
    const inputSpy = vi.fn();
    el.addEventListener('input', inputSpy);

    el.stepUp();

    expect(inputSpy).not.toHaveBeenCalled();
  });

  it('should step with the keyboard', async () => {
    const { screen, el } = await setup(html`<forge-number-input value="1"></forge-number-input>`);
    el.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect.element(screen.getByRole('spinbutton')).toHaveValue('2');
    expect(el.valueAsNumber).toBe(2);
  });

  it('should dispatch change when the input loses focus after a step', async () => {
    const { el } = await setup(html`<forge-number-input value="1"></forge-number-input>`);
    const changeSpy = vi.fn();
    el.addEventListener('change', changeSpy);
    el.focus();

    await userEvent.keyboard('{ArrowUp}');
    expect(changeSpy).not.toHaveBeenCalled();

    await userEvent.tab();
    expect(changeSpy).toHaveBeenCalledTimes(1);
    expect(el.valueAsNumber).toBe(2);
  });

  it('should dispatch change only once when the user types after a step', async () => {
    const { screen, el } = await setup(html`<forge-number-input value="1"></forge-number-input>`);
    const changeSpy = vi.fn();
    el.addEventListener('change', changeSpy);
    el.focus();

    await userEvent.keyboard('{ArrowUp}');
    await userEvent.type(screen.getByRole('spinbutton'), '5');
    await userEvent.tab();

    expect(changeSpy).toHaveBeenCalledTimes(1);
  });

  it('should not dispatch change on blur when no step was applied', async () => {
    const { el } = await setup(html`<forge-number-input value="1"></forge-number-input>`);
    const changeSpy = vi.fn();
    el.addEventListener('change', changeSpy);
    el.focus();

    await userEvent.tab();

    expect(changeSpy).not.toHaveBeenCalled();
  });

  it('should not dispatch change when stepping programmatically without focus', async () => {
    const { el } = await setup(html`<forge-number-input value="1"></forge-number-input>`);
    const changeSpy = vi.fn();
    el.addEventListener('change', changeSpy);

    el.stepUp();
    el.focus();
    await userEvent.tab();

    expect(changeSpy).not.toHaveBeenCalled();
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
      const { screen, el } = await setup(html`<forge-number-input min="0" constrain></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '-5');
      expect(el.value).toBe('5');
    });

    it('should allow any number of decimal places when fractionalDigits is not set', async () => {
      const { screen, el } = await setup();
      await userEvent.type(screen.getByRole('spinbutton'), '1.123456789012345');
      expect(el.value).toBe('1.123456789012345');
    });

    it('should not limit decimal places based on step or min', async () => {
      const { screen, el } = await setup(html`<forge-number-input step="1" min="0.5"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '1.2345');
      expect(el.value).toBe('1.2345');
    });

    it('should not allow typing a value above max', async () => {
      const { screen, el } = await setup(html`<forge-number-input max="10" constrain></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '42');
      expect(el.value).toBe('10');
    });

    it('should not allow typing a value below a negative min', async () => {
      const { screen, el } = await setup(html`<forge-number-input min="-5" constrain></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '-42');
      expect(el.value).toBe('-5');
    });

    it('should raise a value below min when the change is committed', async () => {
      const { screen, el } = await setup(html`<forge-number-input min="10" constrain></forge-number-input>`);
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
      const { screen, el } = await setup(html`<forge-number-input max="10" step="0.1" constrain></forge-number-input>`);
      el.value = '42';
      await el.updateComplete;
      expect(el.value).toBe('10');
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('10');

      el.value = 'abc';
      await el.updateComplete;
      expect(el.value).toBe('');

      el.value = '1.234';
      await el.updateComplete;
      expect(el.value).toBe('1.234');
    });

    it('should update the restrictions when min, max, or step change', async () => {
      const { screen, el } = await setup(html`<forge-number-input value="5" constrain></forge-number-input>`);
      el.max = 3;
      await el.updateComplete;
      expect(el.value).toBe('3');

      el.step = 0.5;
      await el.updateComplete;
      await userEvent.clear(screen.getByRole('spinbutton'));
      await userEvent.type(screen.getByRole('spinbutton'), '1.25');
      expect(el.value).toBe('1.25');
    });
  });

  describe('constrain', () => {
    it('should allow entering a value outside of min and max by default', async () => {
      const { screen, el } = await setup(html`<forge-number-input min="0" max="10"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '-42');
      await userEvent.tab();
      expect(el.value).toBe('-42');
      expect(el.validity.rangeUnderflow).toBe(true);
      expect(el.checkValidity()).toBe(false);

      await userEvent.clear(screen.getByRole('spinbutton'));
      await userEvent.type(screen.getByRole('spinbutton'), '42');
      await userEvent.tab();
      expect(el.value).toBe('42');
      expect(el.validity.rangeOverflow).toBe(true);
    });

    it('should be valid again once the value is within the range', async () => {
      const { el } = await setup(html`<forge-number-input min="0" max="10" value="42"></forge-number-input>`);
      expect(el.validity.valid).toBe(false);
      el.value = '4';
      await el.updateComplete;
      expect(el.validity.valid).toBe(true);
    });

    it('should clamp typed values to min and max when constrain is set', async () => {
      const { screen, el } = await setup(html`<forge-number-input min="0" max="10" constrain></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '42');
      expect(el.value).toBe('10');
      expect(el.validity.valid).toBe(true);
    });

    it('should stop clamping when constrain is removed', async () => {
      const { el } = await setup(html`<forge-number-input max="10" value="5" constrain></forge-number-input>`);
      el.value = '42';
      await el.updateComplete;
      expect(el.value).toBe('10');

      el.constrain = false;
      await el.updateComplete;
      el.value = '42';
      await el.updateComplete;
      expect(el.value).toBe('42');
      expect(el.validity.rangeOverflow).toBe(true);
    });

    it('should allow a minus sign when min is not negative and constrain is not set', async () => {
      const { screen, el } = await setup(html`<forge-number-input min="0"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '-5');
      expect(el.value).toBe('-5');
    });
  });

  describe('number formatting', () => {
    it('should limit decimal places to fractionalDigits', async () => {
      const { screen, el } = await setup(html`<forge-number-input fractional-digits="3"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '1.23456');
      expect(el.value).toBe('1.234');
    });

    it('should limit decimal places to fractionalDigits regardless of step', async () => {
      const { screen, el } = await setup(html`<forge-number-input step="0.1" fractional-digits="0"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '1.5');
      expect(el.value).toBe('15');
    });

    it('should group thousands in the displayed text without changing the value', async () => {
      const { screen, el } = await setup(html`<forge-number-input thousands-separator="," step="any"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '1234567.5');
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('1,234,567.5');
      expect(el.value).toBe('1234567.5');
      expect(el.valueAsNumber).toBe(1234567.5);
    });

    it('should display programmatic values with the separator', async () => {
      const { screen, el } = await setup(html`<forge-number-input thousands-separator=","></forge-number-input>`);
      el.valueAsNumber = 1234567;
      await el.updateComplete;
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('1,234,567');
      expect(el.value).toBe('1234567');
    });

    it('should dispatch change with the unformatted value', async () => {
      const { screen, el } = await setup(html`<forge-number-input thousands-separator=","></forge-number-input>`);
      const changeSpy = vi.fn();
      el.addEventListener('change', () => changeSpy(el.value));
      await userEvent.type(screen.getByRole('spinbutton'), '12345');
      await userEvent.tab();
      expect(changeSpy).toHaveBeenCalledWith('12345');
    });

    it('should submit the unformatted value with the form', async () => {
      const screen = render(html`<form><forge-number-input name="amount" thousands-separator="," value="1234"></forge-number-input></form>`);
      const form = screen.container.querySelector('form') as HTMLFormElement;
      await (form.querySelector('forge-number-input') as NumberInputComponent).updateComplete;
      expect(new FormData(form).get('amount')).toBe('1234');
    });

    it('should step through formatted values', async () => {
      const { screen, el } = await setup(html`<forge-number-input thousands-separator="," value="999"></forge-number-input>`);
      el.stepUp();
      await el.updateComplete;
      expect(el.value).toBe('1000');
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('1,000');
    });

    it('should use a custom radix and keep a dot in the value', async () => {
      const { screen, el } = await setup(html`<forge-number-input radix="," thousands-separator="." step="any"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '1234,5');
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('1.234,5');
      expect(el.value).toBe('1234.5');
    });

    it('should map other characters to the radix', async () => {
      const { screen, el } = await setup(html`<forge-number-input radix="," step="any"></forge-number-input>`);
      el.mapToRadix = ['.', '/'];
      await el.updateComplete;
      await userEvent.type(screen.getByRole('spinbutton'), '1/5');
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('1,5');
      expect(el.value).toBe('1.5');
    });

    it('should pad fractional zeros when the change is committed', async () => {
      const { screen, el } = await setup(html`<forge-number-input fractional-digits="2" pad-zeros></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '5');
      await userEvent.tab();
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('5.00');
      expect(el.value).toBe('5.00');
    });

    it('should normalize zeros when the change is committed', async () => {
      const { screen, el } = await setup(html`<forge-number-input step="any" trim-zeros></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '007.500');
      await userEvent.tab();
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('7.5');
      expect(el.value).toBe('7.5');
    });

    it('should leave zeros alone by default', async () => {
      const { el } = await setup(html`<forge-number-input step="any"></forge-number-input>`);
      el.value = '007.500';
      await el.updateComplete;
      expect(el.value).toBe('007.500');
    });

    it('should reject out-of-range input instead of fixing it when autofix is off', async () => {
      const { screen, el } = await setup(html`<forge-number-input max="50" constrain autofix="false"></forge-number-input>`);
      await userEvent.type(screen.getByRole('spinbutton'), '99');
      expect(el.value).toBe('9');
    });

    it('should reformat the displayed text when the options change', async () => {
      const { screen, el } = await setup(html`<forge-number-input value="1234.5" step="any"></forge-number-input>`);
      el.thousandsSeparator = ' ';
      await el.updateComplete;
      await expect.element(screen.getByRole('spinbutton')).toHaveValue('1 234.5');
      expect(el.value).toBe('1234.5');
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
