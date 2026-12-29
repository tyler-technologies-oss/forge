import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-lit';
import type { PopoverComponent } from '../../popover/popover.js';
import type { TimePickerNeoComponent } from '../../picker/time-picker-neo/time-picker-neo.js';
import type { TimeInputComponent } from './time-input.js';

import '../../picker/time-picker-neo/time-picker-neo.js';
import './time-input.js';

const setup = async (
  template = html`<forge-time-input label="Time"></forge-time-input>`
): Promise<{ screen: ReturnType<typeof render>; el: TimeInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-time-input') as TimeInputComponent;
  await el.updateComplete;
  return { screen, el };
};

interface PickerOptions {
  value?: string;
  format?: string;
  disabled?: boolean;
  readonly?: boolean;
}

const setupWithPicker = async ({ value, format, disabled = false, readonly = false }: PickerOptions = {}): ReturnType<typeof setup> => {
  const result = await setup(html`
    <forge-time-input label="Time" value=${ifDefined(value)} format=${ifDefined(format)} ?disabled=${disabled} ?readonly=${readonly}>
      <div slot="picker" id="picker" tabindex="0">Picker</div>
    </forge-time-input>
  `);
  await vi.waitFor(() => expect(result.el.shadowRoot?.querySelector('[part="picker-button"]')).not.toBeNull());
  return result;
};

const getControl = (el: TimeInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getButton = (el: TimeInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="picker-button"]') ?? null;
const getPopover = (el: TimeInputComponent): PopoverComponent => el.shadowRoot?.querySelector('forge-popover') as PopoverComponent;
const getPicker = (el: TimeInputComponent): HTMLElement => el.querySelector('#picker') as HTMLElement;

const type = async (el: TimeInputComponent, text: string): Promise<void> => {
  await userEvent.click(getControl(el));
  await userEvent.keyboard(text);
  await el.updateComplete;
};

const waitForOpen = async (el: TimeInputComponent, open = true): Promise<void> => {
  await vi.waitFor(() => expect(getPopover(el).open).toBe(open));
  await el.updateComplete;
};

const timeOf = (date: Date | null): [number, number, number] | null => (date ? [date.getHours(), date.getMinutes(), date.getSeconds()] : null);

describe('TimeInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should be accessible with a picker', async () => {
    const { el } = await setupWithPicker();
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-time-input') as TimeInputComponent;
    expect(el.format).toBe('hh:mm a');
    expect(el.value).toBe('');
    expect(el.valueAsDate).toBeNull();
  });

  describe('format', () => {
    it('should parse the value using the default format', async () => {
      const { el } = await setup(html`<forge-time-input value="03:45 PM"></forge-time-input>`);
      expect(timeOf(el.valueAsDate)).toEqual([15, 45, 0]);
    });

    it('should parse 12 AM as midnight and 12 PM as noon', async () => {
      const { el } = await setup(html`<forge-time-input value="12:00 AM"></forge-time-input>`);
      expect(timeOf(el.valueAsDate)).toEqual([0, 0, 0]);
      el.value = '12:30 PM';
      expect(timeOf(el.valueAsDate)).toEqual([12, 30, 0]);
    });

    it('should parse the value using a 24-hour format', async () => {
      const { el } = await setup(html`<forge-time-input format="HH:mm:ss" value="23:15:42"></forge-time-input>`);
      expect(timeOf(el.valueAsDate)).toEqual([23, 15, 42]);
    });

    it('should return the time on the current day', async () => {
      const { el } = await setup(html`<forge-time-input value="03:45 PM"></forge-time-input>`);
      const today = new Date();
      expect(el.valueAsDate?.toDateString()).toBe(today.toDateString());
    });

    it('should reformat the value when the format changes', async () => {
      const { el } = await setup(html`<forge-time-input value="03:45 PM"></forge-time-input>`);
      el.format = 'HH:mm';
      await el.updateComplete;
      expect(el.value).toBe('15:45');
      expect(getControl(el).value).toBe('15:45');
    });

    it('should not reformat a partial time into a full time when the format changes', async () => {
      const { el } = await setup(html`<forge-time-input value="03:4"></forge-time-input>`);
      el.format = 'HH:mm';
      await el.updateComplete;
      expect(el.valueAsDate).toBeNull();
    });

    it('should fall back to the default format when the format is invalid', async () => {
      const { el } = await setup(html`<forge-time-input format="HH 'mm" value="03:45 PM"></forge-time-input>`);
      expect(timeOf(el.valueAsDate)).toEqual([15, 45, 0]);
    });

    it('should not write the default format as an attribute', async () => {
      const { el } = await setup();
      expect(el.hasAttribute('format')).toBe(false);
    });
  });

  describe('value', () => {
    it('should format the time when valueAsDate is set', async () => {
      const { el } = await setup();
      el.valueAsDate = new Date(2026, 0, 5, 9, 5);
      await el.updateComplete;
      expect(el.value).toBe('09:05 AM');
      expect(getControl(el).value).toBe('09:05 AM');
    });

    it('should clear the value when valueAsDate is set to null', async () => {
      const { el } = await setup(html`<forge-time-input value="03:45 PM"></forge-time-input>`);
      el.valueAsDate = null;
      await el.updateComplete;
      expect(el.value).toBe('');
    });

    it('should update the value as the user types', async () => {
      const { el } = await setup();
      await type(el, '0345pm');
      expect(el.value).toBe('03:45 PM');
      expect(timeOf(el.valueAsDate)).toEqual([15, 45, 0]);
    });

    it('should return null for a partially typed time', async () => {
      const { el } = await setup();
      await type(el, '03');
      expect(el.valueAsDate).toBeNull();
    });

    it('should submit the value with the form', async () => {
      const { screen } = await setup(html`<form><forge-time-input name="start" value="03:45 PM"></forge-time-input></form>`);
      const form = screen.container.querySelector('form') as HTMLFormElement;
      expect(new FormData(form).get('start')).toBe('03:45 PM');
    });

    it('should restore the default value when the form is reset', async () => {
      const { screen, el } = await setup(html`<form><forge-time-input name="start" value="03:45 PM"></forge-time-input></form>`);
      el.valueAsDate = new Date(2027, 0, 1, 8, 0);
      await el.updateComplete;
      (screen.container.querySelector('form') as HTMLFormElement).reset();
      await el.updateComplete;
      expect(el.value).toBe('03:45 PM');
    });
  });

  describe('mask', () => {
    it('should insert separators as the user types', async () => {
      const { el } = await setup();
      await type(el, '0345');
      expect(getControl(el).value).toBe('03:45 __');
      expect(el.value).toBe('03:45 ');
    });

    it('should show placeholder characters for the rest of the time while focused', async () => {
      const { el } = await setup();
      await type(el, '03');
      expect(getControl(el).value).toBe('03:__ __');
      expect(el.value).toBe('03:');
    });

    it('should show the placeholder characters as soon as the input is focused', async () => {
      const { el } = await setup();
      await userEvent.click(getControl(el));
      expect(getControl(el).value).toBe('__:__ __');
      expect(el.value).toBe('');
    });

    it('should complete AM from the first letter typed', async () => {
      const { el } = await setup();
      await type(el, '0345a');
      expect(el.value).toBe('03:45 AM');
    });

    it('should complete PM from the first letter typed', async () => {
      const { el } = await setup();
      await type(el, '0345p');
      expect(el.value).toBe('03:45 PM');
    });

    it('should accept uppercase day period letters', async () => {
      const { el } = await setup();
      await type(el, '0345P');
      expect(el.value).toBe('03:45 PM');
    });

    it('should remove the placeholder characters when the input loses focus', async () => {
      const { el } = await setup();
      await type(el, '0345pm');
      await userEvent.tab();
      await el.updateComplete;
      expect(getControl(el).value).toBe('03:45 PM');
      expect(el.value).toBe('03:45 PM');
    });

    it('should clear an incomplete time when the input loses focus', async () => {
      const { el } = await setup();
      await type(el, '0345');
      await userEvent.tab();
      await el.updateComplete;
      expect(getControl(el).value).toBe('');
      expect(el.value).toBe('');
      expect(el.checkValidity()).toBe(true);
    });

    it('should dispatch input and change events when an incomplete time is cleared', async () => {
      const { el } = await setup();
      const onInput = vi.fn();
      const onChange = vi.fn();
      el.addEventListener('input', onInput);
      el.addEventListener('change', onChange);
      await type(el, '03');
      onInput.mockClear();
      onChange.mockClear();
      await userEvent.tab();
      await el.updateComplete;
      expect(onInput).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls.length).toBeGreaterThan(0);
    });

    it('should leave the input empty when it loses focus without being edited', async () => {
      const { el } = await setup();
      await userEvent.click(getControl(el));
      await userEvent.tab();
      await el.updateComplete;
      expect(getControl(el).value).toBe('');
      expect(el.checkValidity()).toBe(true);
    });

    it('should keep the placeholder characters when the value is set while focused', async () => {
      const { el } = await setup();
      await userEvent.click(getControl(el));
      el.value = '03:45';
      await el.updateComplete;
      expect(getControl(el).value).toBe('03:45 __');
    });

    it('should ignore characters that are not digits in the hour and minute', async () => {
      const { el } = await setup();
      await type(el, '0x3y4z5pm');
      expect(el.value).toBe('03:45 PM');
    });

    it('should not accept more characters than the format allows', async () => {
      const { el } = await setup();
      await type(el, '0345pm9999');
      expect(el.value).toBe('03:45 PM');
    });

    it('should limit the hour to a valid 12-hour hour', async () => {
      const { el } = await setup();
      await type(el, '13');
      expect(el.value).not.toMatch(/^13/);
    });

    it('should pad an hour that can only be a single digit', async () => {
      const { el } = await setup();
      await type(el, '5');
      expect(el.value).toBe('05:');
    });

    it('should limit the minutes to a valid minute', async () => {
      const { el } = await setup();
      await type(el, '0375');
      expect(el.value).not.toMatch(/^03:75/);
    });

    it('should pad a minute that can only be a single digit', async () => {
      const { el } = await setup();
      await type(el, '036');
      expect(el.value).toBe('03:06 ');
    });

    it('should apply a 24-hour format', async () => {
      const { el } = await setup(html`<forge-time-input format="HH:mm"></forge-time-input>`);
      await type(el, '2359');
      expect(el.value).toBe('23:59');
    });

    it('should limit the hour to 23 in a 24-hour format', async () => {
      const { el } = await setup(html`<forge-time-input format="HH:mm"></forge-time-input>`);
      await type(el, '24');
      expect(el.value).not.toMatch(/^24/);
    });

    it('should accept seconds', async () => {
      const { el } = await setup(html`<forge-time-input format="HH:mm:ss"></forge-time-input>`);
      await type(el, '091530');
      expect(el.value).toBe('09:15:30');
    });

    it('should apply the new format when the format changes', async () => {
      const { el } = await setup();
      el.format = 'HH:mm';
      await el.updateComplete;
      await type(el, '2359');
      expect(el.value).toBe('23:59');
    });

    it('should limit text to the time parts when the format also has date parts', async () => {
      const { el } = await setup(html`<forge-time-input format="yyyy-MM-dd HH:mm"></forge-time-input>`);
      await type(el, '2359');
      expect(el.value).toBe('23:59');
    });

    it('should accept any text when the format has parts that cannot be masked', async () => {
      const { el } = await setup(html`<forge-time-input format="HH:mm z"></forge-time-input>`);
      await type(el, 'abc');
      expect(el.value).toBe('abc');
    });

    it('should limit programmatic values to the format', async () => {
      const { el } = await setup(html`<forge-time-input value="03:45 PMabc"></forge-time-input>`);
      expect(el.value).toBe('03:45 PM');
    });
  });

  describe('validation', () => {
    it('should be valid when empty', async () => {
      const { el } = await setup();
      expect(el.checkValidity()).toBe(true);
    });

    it('should be valid for a real time', async () => {
      const { el } = await setup(html`<forge-time-input value="03:45 PM"></forge-time-input>`);
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid for a partially entered time', async () => {
      const { el } = await setup(html`<forge-time-input value="03:4"></forge-time-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.customError).toBe(true);
      expect(el.validationMessage).toBe('Enter a time in the format hh:mm a.');
    });

    it('should become valid when the text is corrected', async () => {
      const { el } = await setup(html`<forge-time-input value="03:4"></forge-time-input>`);
      el.value = '03:45 PM';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid when required and empty', async () => {
      const { el } = await setup(html`<forge-time-input required></forge-time-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
    });

    it('should show the validation message after the input is blurred', async () => {
      const { el } = await setup(html`<forge-time-input label="Time" format="HH:mm z" value="abc"></forge-time-input>`);
      await userEvent.click(getControl(el));
      await userEvent.tab();
      await el.updateComplete;
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="support-text"]')?.textContent).toContain('Enter a time in the format HH:mm z.');
    });

    it('should keep a custom validity message set by the consumer', async () => {
      const { el } = await setup(html`<forge-time-input value="03:45 PM"></forge-time-input>`);
      el.setCustomValidity('Not available');
      await el.updateComplete;
      expect(el.validationMessage).toBe('Not available');
      el.setCustomValidity('');
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should report the invalid time message again after the custom validity is cleared', async () => {
      const { el } = await setup(html`<forge-time-input value="03:4"></forge-time-input>`);
      el.setCustomValidity('Not available');
      el.setCustomValidity('');
      expect(el.validationMessage).toBe('Enter a time in the format hh:mm a.');
    });
  });

  describe('without a picker', () => {
    it('should not render the picker button', async () => {
      const { el } = await setup();
      expect(getButton(el)).toBeNull();
    });

    it('should not open anything when the down arrow key is pressed', async () => {
      const { el } = await setup();
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      expect(getPopover(el).open).toBe(false);
    });

    it('should render the list icon when it has a list', async () => {
      const { el } = await setup(html`<forge-time-input list="options"></forge-time-input>`);
      expect(el.shadowRoot?.querySelector('[part="list-icon"]')).not.toBeNull();
    });

    it('should render the picker button when an element is slotted later', async () => {
      const { el } = await setup();
      const picker = document.createElement('div');
      picker.slot = 'picker';
      el.appendChild(picker);
      await vi.waitFor(() => expect(getButton(el)).not.toBeNull());
    });

    it('should remove the picker button when the element is removed', async () => {
      const { el } = await setupWithPicker();
      getPicker(el).remove();
      await vi.waitFor(() => expect(getButton(el)).toBeNull());
    });
  });

  describe('with a picker', () => {
    it('should render the picker button', async () => {
      const { el } = await setupWithPicker();
      expect(getButton(el)?.localName).toBe('forge-icon-button');
      expect(getButton(el)?.getAttribute('aria-label')).toBe('Choose time');
      expect(getButton(el)?.getAttribute('aria-expanded')).toBe('false');
    });

    it('should disable the picker button when the input is disabled', async () => {
      const { el } = await setupWithPicker({ disabled: true });
      expect(getButton(el)?.hasAttribute('disabled')).toBe(true);
    });

    it('should disable the picker button when the input is read only', async () => {
      const { el } = await setupWithPicker({ readonly: true });
      expect(getButton(el)?.hasAttribute('disabled')).toBe(true);
    });

    it('should open the picker when the picker button is clicked', async () => {
      const { el } = await setupWithPicker({ value: '03:45 PM' });
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      expect(getButton(el)?.getAttribute('aria-expanded')).toBe('true');
    });

    it('should close the picker when the picker button is clicked again', async () => {
      const { el } = await setupWithPicker();
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el, false);
      expect(getButton(el)?.getAttribute('aria-expanded')).toBe('false');
    });

    it('should open the picker when the down arrow key is pressed in the input', async () => {
      const { el } = await setupWithPicker();
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
    });

    it('should not open the picker when the down arrow key is pressed with a modifier', async () => {
      const { el } = await setupWithPicker();
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
      expect(getPopover(el).open).toBe(false);
    });

    it('should not open the picker with the down arrow key when read only', async () => {
      const { el } = await setupWithPicker({ readonly: true });
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      expect(getPopover(el).open).toBe(false);
    });

    it('should move focus into the picker when it opens', async () => {
      const { el } = await setupWithPicker();
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
      await vi.waitFor(() => expect(document.activeElement).toBe(getPicker(el)));
    });

    it('should close the picker and focus the input when escape is pressed', async () => {
      const { el } = await setupWithPicker();
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
      await userEvent.keyboard('{Escape}');
      await waitForOpen(el, false);
      await vi.waitFor(() => expect(el.shadowRoot?.activeElement).toBe(getControl(el)));
    });

    it('should close the picker when focus moves outside of the input', async () => {
      const { screen, el } = await setupWithPicker();
      const other = document.createElement('button');
      screen.container.appendChild(other);
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
      other.focus();
      await waitForOpen(el, false);
    });

    it('should keep the typed value when the picker opens', async () => {
      const { el } = await setupWithPicker();
      await type(el, '0345pm');
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
      expect(el.value).toBe('03:45 PM');
    });

    it('should close the picker when the input becomes read only', async () => {
      const { el } = await setupWithPicker();
      el.showPicker();
      await waitForOpen(el);
      el.readonly = true;
      await el.updateComplete;
      await waitForOpen(el, false);
    });

    it('should open and close the picker with showPicker and hidePicker', async () => {
      const { el } = await setupWithPicker();
      el.showPicker();
      await waitForOpen(el);
      el.hidePicker();
      await waitForOpen(el, false);
    });

    it('should not open the picker with showPicker when disabled', async () => {
      const { el } = await setupWithPicker({ disabled: true });
      el.showPicker();
      expect(getPopover(el).open).toBe(false);
    });
  });

  describe('clear button', () => {
    const getClear = (el: TimeInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="clear"]') ?? null;

    it('should not render the clear button by default', async () => {
      const { el } = await setup(html`<forge-time-input label="Time" value="10:30 AM"></forge-time-input>`);
      expect(el.clear).toBe(false);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when there is no value', async () => {
      const { el } = await setup(html`<forge-time-input label="Time" clear></forge-time-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should render the clear button when clear is set and there is a value', async () => {
      const { el } = await setup(html`<forge-time-input label="Time" value="10:30 AM" clear></forge-time-input>`);
      expect(getClear(el)).not.toBeNull();
    });

    it('should not render the clear button when disabled', async () => {
      const { el } = await setup(html`<forge-time-input label="Time" value="10:30 AM" clear disabled></forge-time-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when readonly', async () => {
      const { el } = await setup(html`<forge-time-input label="Time" value="10:30 AM" clear readonly></forge-time-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should remove the clear button when the input becomes disabled', async () => {
      const { el } = await setup(html`<forge-time-input label="Time" value="10:30 AM" clear></forge-time-input>`);
      el.disabled = true;
      await el.updateComplete;
      expect(getClear(el)).toBeNull();
    });

    it('should clear the value, dispatch events, and focus the input when clicked', async () => {
      const { screen, el } = await setup(html`<forge-time-input label="Time" value="10:30 AM" clear></forge-time-input>`);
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
      const { el } = await setup(html`<forge-time-input label="Field" autocomplete="off"></forge-time-input>`);
      expect((el.shadowRoot?.querySelector('input') as HTMLInputElement).getAttribute('autocomplete')).toBe('off');
    });

    it('should not set autocomplete on the native input by default', async () => {
      const { el } = await setup();
      expect((el.shadowRoot?.querySelector('input') as HTMLInputElement).hasAttribute('autocomplete')).toBe(false);
    });
  });

  describe('min, max, and step', () => {
    it('should default min, max, and step to null', async () => {
      const { el } = await setup();
      expect(el.min).toBeNull();
      expect(el.max).toBeNull();
      expect(el.step).toBeNull();
    });

    it('should be invalid when the time is before min', async () => {
      const { el } = await setup(html`<forge-time-input min="09:00" value="08:30 AM"></forge-time-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a time no earlier than 09:00 AM.');
    });

    it('should be invalid when the time is after max', async () => {
      const { el } = await setup(html`<forge-time-input max="17:00" value="05:30 PM"></forge-time-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a time no later than 05:00 PM.');
    });

    it('should be valid between min and max', async () => {
      const { el } = await setup(html`<forge-time-input min="09:00" max="17:00" value="12:00 PM"></forge-time-input>`);
      expect(el.checkValidity()).toBe(true);
    });

    it('should treat a max before min as a range that crosses midnight', async () => {
      const { el } = await setup(html`<forge-time-input min="22:00" max="06:00" value="11:00 PM"></forge-time-input>`);
      expect(el.checkValidity()).toBe(true);
      el.value = '05:00 AM';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
      el.value = '12:00 PM';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a time between 10:00 PM and 06:00 AM.');
    });

    it('should require the time to be a whole number of seconds from min', async () => {
      const { el } = await setup(html`<forge-time-input min="09:00" step="900" value="09:10 AM"></forge-time-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a time in steps of 900 seconds from 09:00 AM.');
      el.value = '09:15 AM';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should measure step from midnight when there is no min', async () => {
      const { el } = await setup(html`<forge-time-input step="3600" value="10:30 AM"></forge-time-input>`);
      expect(el.checkValidity()).toBe(false);
      el.value = '10:00 AM';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should accept a min with seconds', async () => {
      const { el } = await setup(html`<forge-time-input format="HH:mm:ss" min="09:00:30" value="09:00:10"></forge-time-input>`);
      expect(el.checkValidity()).toBe(false);
    });
  });
  describe('with a time picker', () => {
    const setupWithTimePicker = async (value?: string): Promise<{ el: TimeInputComponent; timePicker: TimePickerNeoComponent; wrapper: HTMLElement }> => {
      const { screen, el } = await setup(html`
        <div id="wrapper">
          <forge-time-input label="Time" value=${ifDefined(value)}>
            <forge-time-picker-neo slot="picker" min="09:00" max="12:00"></forge-time-picker-neo>
          </forge-time-input>
        </div>
      `);
      const timePicker = el.querySelector('forge-time-picker-neo') as TimePickerNeoComponent;
      await timePicker.updateComplete;
      await vi.waitFor(() => expect(getButton(el)).not.toBeNull());
      return { el, timePicker, wrapper: screen.container.querySelector('#wrapper') as HTMLElement };
    };

    const getOption = (timePicker: TimePickerNeoComponent, label: string): HTMLElement =>
      Array.from(timePicker.querySelectorAll<HTMLElement>('forge-option')).find(option => option.textContent?.trim() === label) as HTMLElement;

    const setupSharing = async (attributes: string, pickerAttributes = ''): Promise<{ el: TimeInputComponent; timePicker: TimePickerNeoComponent }> => {
      const container = document.createElement('div');
      container.innerHTML = `<forge-time-input label="Time" ${attributes}><forge-time-picker-neo slot="picker" ${pickerAttributes}></forge-time-picker-neo></forge-time-input>`;
      document.body.appendChild(container);
      const el = container.querySelector('forge-time-input') as TimeInputComponent;
      const timePicker = container.querySelector('forge-time-picker-neo') as TimePickerNeoComponent;
      await Promise.all([el.updateComplete, timePicker.updateComplete]);
      return { el, timePicker };
    };
    const labelsOf = (timePicker: TimePickerNeoComponent): string[] =>
      Array.from(timePicker.querySelectorAll('forge-option')).map(option => option.textContent?.trim() ?? '');

    it('should share step with the picker', async () => {
      const { el, timePicker } = await setupSharing('min="09:00" max="10:00" step="1200" format="HH:mm"');
      await vi.waitFor(() => expect(labelsOf(timePicker)).toEqual(['09:00', '09:20', '09:40', '10:00']));
      el.step = 3600;
      await el.updateComplete;
      await vi.waitFor(() => expect(labelsOf(timePicker)).toEqual(['09:00', '10:00']));
    });

    it('should prefer the step that is set on the picker', async () => {
      const { timePicker } = await setupSharing('min="09:00" max="10:00" step="1200" format="HH:mm"', 'step="900"');
      await vi.waitFor(() => expect(labelsOf(timePicker)).toEqual(['09:00', '09:15', '09:30', '09:45', '10:00']));
    });

    it('should share min, max, and format with the picker', async () => {
      const { timePicker } = await setupSharing('min="09:00" max="10:00" format="HH:mm"');
      await vi.waitFor(() => expect(labelsOf(timePicker)).toEqual(['09:00', '09:30', '10:00']));
    });

    it('should update the picker when min, max, or format change', async () => {
      const { el, timePicker } = await setupSharing('min="09:00" max="10:00" format="HH:mm"');
      await vi.waitFor(() => expect(labelsOf(timePicker)).toHaveLength(3));
      el.max = '11:00';
      el.format = 'h:mm a';
      await el.updateComplete;
      await vi.waitFor(() => expect(labelsOf(timePicker)).toEqual(['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM']));
    });

    it('should prefer the settings that are set on the picker', async () => {
      const { timePicker } = await setupSharing('min="09:00" max="10:00" format="HH:mm"', 'min="13:00" max="14:00" format="h:mm a"');
      await vi.waitFor(() => expect(labelsOf(timePicker)).toEqual(['1:00 PM', '1:30 PM', '2:00 PM']));
    });

    it('should use the format of the input when the input has no min or max', async () => {
      const { timePicker } = await setupSharing('format="HH:mm"', 'step="21600"');
      await vi.waitFor(() => expect(labelsOf(timePicker)).toEqual(['00:00', '06:00', '12:00', '18:00']));
    });

    it('should list times across midnight when the max of the input is before the min', async () => {
      const { timePicker } = await setupSharing('min="23:00" max="00:30" format="HH:mm"');
      await vi.waitFor(() => expect(labelsOf(timePicker)).toEqual(['23:00', '23:30', '00:00', '00:30']));
    });

    it('should select the typed time in the picker', async () => {
      const { el, timePicker } = await setupWithTimePicker('10:30 AM');
      await vi.waitFor(() => expect(timePicker.value).toBe('10:30'));
      el.value = '09:00 AM';
      await el.updateComplete;
      expect(timePicker.value).toBe('09:00');
    });

    it('should clear the picker when the value is cleared or is not a time', async () => {
      const { el, timePicker } = await setupWithTimePicker('10:30 AM');
      await vi.waitFor(() => expect(timePicker.value).toBe('10:30'));
      el.value = '';
      await el.updateComplete;
      expect(timePicker.value).toBe('');
    });

    it('should give the picker an accessible name', async () => {
      const { timePicker } = await setupWithTimePicker();
      await vi.waitFor(() => expect(timePicker.getAttribute('aria-label')).toBe('Choose time'));
    });

    it('should write the chosen time into the input, close the picker, and focus the input', async () => {
      const { el } = await setupWithTimePicker();
      el.showPicker();
      await waitForOpen(el);
      const option = getOption(el.querySelector('forge-time-picker-neo') as TimePickerNeoComponent, '10:00 AM');
      await userEvent.click(option);
      await el.updateComplete;
      expect(el.value).toBe('10:00 AM');
      await waitForOpen(el, false);
      expect(el.shadowRoot?.activeElement).toBe(getControl(el));
    });

    it('should dispatch input and change events from the input only once, and not from the picker', async () => {
      const { el, timePicker, wrapper } = await setupWithTimePicker();
      const seen: Array<[string, EventTarget | null]> = [];
      wrapper.addEventListener('input', evt => seen.push(['input', evt.target]));
      wrapper.addEventListener('change', evt => seen.push(['change', evt.target]));
      el.showPicker();
      await waitForOpen(el);
      await userEvent.click(getOption(timePicker, '09:30 AM'));
      await el.updateComplete;
      expect(seen).toEqual([
        ['input', el],
        ['change', el]
      ]);
    });

    it('should not dispatch events when the chosen time is already the value', async () => {
      const { el, timePicker, wrapper } = await setupWithTimePicker('09:30 AM');
      const handler = vi.fn();
      wrapper.addEventListener('change', handler);
      el.showPicker();
      await waitForOpen(el);
      await userEvent.click(getOption(timePicker, '09:30 AM'));
      await waitForOpen(el, false);
      expect(handler).not.toHaveBeenCalled();
    });

    it('should leave the input unchanged when the picker change event is canceled', async () => {
      const { el, timePicker } = await setupWithTimePicker('09:00 AM');
      timePicker.addEventListener('change', evt => evt.preventDefault());
      el.showPicker();
      await waitForOpen(el);
      await userEvent.click(getOption(timePicker, '10:00 AM'));
      await el.updateComplete;
      expect(el.value).toBe('09:00 AM');
    });

    it('should start from the current time in the picker when it opens', async () => {
      const { el } = await setupWithTimePicker('09:30 AM');
      el.showPicker();
      await waitForOpen(el);
      await vi.waitFor(() => expect(document.activeElement).toBe(el.querySelector('forge-time-picker-neo')));
      await userEvent.keyboard('{ArrowDown}{Enter}');
      await el.updateComplete;
      expect(el.value).toBe('10:00 AM');
    });

    it('should write the chosen time in the format of the input', async () => {
      const { el, timePicker } = await setupWithTimePicker();
      el.format = 'HH:mm';
      await el.updateComplete;
      el.showPicker();
      await waitForOpen(el);
      await userEvent.click(getOption(timePicker, '11:00'));
      await el.updateComplete;
      expect(el.value).toBe('11:00');
    });
  });
});
