import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-lit';
import type { PopoverComponent } from '../../popover/popover.js';
import type { DatetimeInputComponent } from './datetime-input.js';

import './datetime-input.js';

const setup = async (
  template = html`<forge-datetime-input label="Date and time"></forge-datetime-input>`
): Promise<{ screen: ReturnType<typeof render>; el: DatetimeInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-datetime-input') as DatetimeInputComponent;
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
    <forge-datetime-input label="Date and time" value=${ifDefined(value)} format=${ifDefined(format)} ?disabled=${disabled} ?readonly=${readonly}>
      <div slot="picker" id="picker" tabindex="0">Picker</div>
    </forge-datetime-input>
  `);
  await vi.waitFor(() => expect(result.el.shadowRoot?.querySelector('[part="picker-button"]')).not.toBeNull());
  return result;
};

const getControl = (el: DatetimeInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getButton = (el: DatetimeInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="picker-button"]') ?? null;
const getPopover = (el: DatetimeInputComponent): PopoverComponent => el.shadowRoot?.querySelector('forge-popover') as PopoverComponent;
const getPicker = (el: DatetimeInputComponent): HTMLElement => el.querySelector('#picker') as HTMLElement;

const type = async (el: DatetimeInputComponent, text: string): Promise<void> => {
  await userEvent.click(getControl(el));
  await userEvent.keyboard(text);
  await el.updateComplete;
};

const waitForOpen = async (el: DatetimeInputComponent, open = true): Promise<void> => {
  await vi.waitFor(() => expect(getPopover(el).open).toBe(open));
  await el.updateComplete;
};

const partsOf = (date: Date | null): number[] | null =>
  date ? [date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds()] : null;

describe('DatetimeInput', () => {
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
    const el = document.createElement('forge-datetime-input') as DatetimeInputComponent;
    expect(el.format).toBe('MM/dd/yyyy hh:mm a');
    expect(el.value).toBe('');
    expect(el.valueAsDate).toBeNull();
  });

  describe('format', () => {
    it('should parse the value using the default format', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 03:45 PM"></forge-datetime-input>`);
      expect(partsOf(el.valueAsDate)).toEqual([2026, 11, 10, 15, 45, 0]);
    });

    it('should parse 12 AM as midnight and 12 PM as noon', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 12:00 AM"></forge-datetime-input>`);
      expect(partsOf(el.valueAsDate)).toEqual([2026, 11, 10, 0, 0, 0]);
      el.value = '12/10/2026 12:30 PM';
      expect(partsOf(el.valueAsDate)).toEqual([2026, 11, 10, 12, 30, 0]);
    });

    it('should parse the value using a 24-hour format', async () => {
      const { el } = await setup(html`<forge-datetime-input format="yyyy-MM-dd HH:mm:ss" value="2026-12-10 23:15:42"></forge-datetime-input>`);
      expect(partsOf(el.valueAsDate)).toEqual([2026, 11, 10, 23, 15, 42]);
    });

    it('should reformat the value when the format changes', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 03:45 PM"></forge-datetime-input>`);
      el.format = 'yyyy-MM-dd HH:mm';
      await el.updateComplete;
      expect(el.value).toBe('2026-12-10 15:45');
      expect(getControl(el).value).toBe('2026-12-10 15:45');
    });

    it('should not reformat a partial value into a full value when the format changes', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/1"></forge-datetime-input>`);
      el.format = 'yyyy-MM-dd HH:mm';
      await el.updateComplete;
      expect(el.valueAsDate).toBeNull();
    });

    it('should fall back to the default format when the format is invalid', async () => {
      const { el } = await setup(html`<forge-datetime-input format="HH 'mm" value="12/10/2026 03:45 PM"></forge-datetime-input>`);
      expect(partsOf(el.valueAsDate)).toEqual([2026, 11, 10, 15, 45, 0]);
    });

    it('should not write the default format as an attribute', async () => {
      const { el } = await setup();
      expect(el.hasAttribute('format')).toBe(false);
    });
  });

  describe('value', () => {
    it('should format the date and time when valueAsDate is set', async () => {
      const { el } = await setup();
      el.valueAsDate = new Date(2026, 0, 5, 9, 5);
      await el.updateComplete;
      expect(el.value).toBe('01/05/2026 09:05 AM');
      expect(getControl(el).value).toBe('01/05/2026 09:05 AM');
    });

    it('should clear the value when valueAsDate is set to null', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 03:45 PM"></forge-datetime-input>`);
      el.valueAsDate = null;
      await el.updateComplete;
      expect(el.value).toBe('');
    });

    it('should update the value as the user types', async () => {
      const { el } = await setup();
      await type(el, '121020260345pm');
      expect(el.value).toBe('12/10/2026 03:45 PM');
      expect(partsOf(el.valueAsDate)).toEqual([2026, 11, 10, 15, 45, 0]);
    });

    it('should return null when only the date is typed', async () => {
      const { el } = await setup();
      await type(el, '12102026');
      expect(el.valueAsDate).toBeNull();
    });

    it('should submit the value with the form', async () => {
      const { screen } = await setup(html`<form><forge-datetime-input name="start" value="12/10/2026 03:45 PM"></forge-datetime-input></form>`);
      const form = screen.container.querySelector('form') as HTMLFormElement;
      expect(new FormData(form).get('start')).toBe('12/10/2026 03:45 PM');
    });

    it('should restore the default value when the form is reset', async () => {
      const { screen, el } = await setup(html`<form><forge-datetime-input name="start" value="12/10/2026 03:45 PM"></forge-datetime-input></form>`);
      el.valueAsDate = new Date(2027, 0, 1, 8, 0);
      await el.updateComplete;
      (screen.container.querySelector('form') as HTMLFormElement).reset();
      await el.updateComplete;
      expect(el.value).toBe('12/10/2026 03:45 PM');
    });
  });

  describe('mask', () => {
    it('should insert separators as the user types', async () => {
      const { el } = await setup();
      await type(el, '12102026');
      expect(getControl(el).value).toBe('12/10/2026 __:__ __');
      expect(el.value).toBe('12/10/2026 ');
    });

    it('should show placeholder characters for the whole value as soon as the input is focused', async () => {
      const { el } = await setup();
      await userEvent.click(getControl(el));
      expect(getControl(el).value).toBe('__/__/____ __:__ __');
      expect(el.value).toBe('');
    });

    it('should complete AM and PM from the first letter typed', async () => {
      const { el } = await setup();
      await type(el, '121020260345a');
      expect(el.value).toBe('12/10/2026 03:45 AM');
      el.value = '';
      await el.updateComplete;
      await type(el, '121020260345P');
      expect(el.value).toBe('12/10/2026 03:45 PM');
    });

    it('should remove the placeholder characters when the input loses focus', async () => {
      const { el } = await setup();
      await type(el, '121020260345pm');
      await userEvent.tab();
      await el.updateComplete;
      expect(getControl(el).value).toBe('12/10/2026 03:45 PM');
      expect(el.value).toBe('12/10/2026 03:45 PM');
    });

    it('should clear an incomplete value when the input loses focus', async () => {
      const { el } = await setup();
      await type(el, '12102026');
      await userEvent.tab();
      await el.updateComplete;
      expect(getControl(el).value).toBe('');
      expect(el.value).toBe('');
      expect(el.checkValidity()).toBe(true);
    });

    it('should limit the month, day, and hour to valid ranges', async () => {
      const { el } = await setup();
      await type(el, '13');
      expect(el.value).not.toMatch(/^13/);
      el.value = '';
      await el.updateComplete;
      await type(el, '12322');
      expect(el.value).not.toMatch(/^12\/32/);
    });

    it('should pad a month, day, hour, and minute that can only be a single digit', async () => {
      const { el } = await setup();
      await type(el, '5');
      expect(el.value).toBe('05/');
      await type(el, '6');
      expect(el.value).toBe('05/06/');
    });

    it('should apply a 24-hour format with seconds', async () => {
      const { el } = await setup(html`<forge-datetime-input format="yyyy-MM-dd HH:mm:ss"></forge-datetime-input>`);
      await type(el, '20261210235930');
      expect(el.value).toBe('2026-12-10 23:59:30');
    });

    it('should apply the new format when the format changes', async () => {
      const { el } = await setup();
      el.format = 'yyyy-MM-dd HH:mm';
      await el.updateComplete;
      await type(el, '202612102359');
      expect(el.value).toBe('2026-12-10 23:59');
    });

    it('should accept any text when the format has parts that cannot be masked', async () => {
      const { el } = await setup(html`<forge-datetime-input format="MM/dd/yyyy HH:mm z"></forge-datetime-input>`);
      await type(el, 'abc');
      expect(el.value).toBe('abc');
    });

    it('should limit programmatic values to the format', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 03:45 PMabc"></forge-datetime-input>`);
      expect(el.value).toBe('12/10/2026 03:45 PM');
    });
  });

  describe('validation', () => {
    it('should be valid when empty', async () => {
      const { el } = await setup();
      expect(el.checkValidity()).toBe(true);
    });

    it('should be valid for a real date and time', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 03:45 PM"></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid for a partially entered value', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 03:4"></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.customError).toBe(true);
      expect(el.validationMessage).toBe('Enter a date and time in the format MM/dd/yyyy hh:mm a.');
    });

    it('should be invalid for a date that does not exist', async () => {
      const { el } = await setup(html`<forge-datetime-input value="02/31/2026 03:45 PM"></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.valueAsDate).toBeNull();
    });

    it('should be invalid when the format has no date', async () => {
      const { el } = await setup(html`<forge-datetime-input format="hh:mm a" value="03:45 PM"></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(false);
    });

    it('should become valid when the text is corrected', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 03:4"></forge-datetime-input>`);
      el.value = '12/10/2026 03:45 PM';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid when required and empty', async () => {
      const { el } = await setup(html`<forge-datetime-input required></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
    });

    it('should keep a custom validity message set by the consumer', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 03:45 PM"></forge-datetime-input>`);
      el.setCustomValidity('Not available');
      await el.updateComplete;
      expect(el.validationMessage).toBe('Not available');
      el.setCustomValidity('');
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should report the invalid value message again after the custom validity is cleared', async () => {
      const { el } = await setup(html`<forge-datetime-input value="12/10/2026 03:4"></forge-datetime-input>`);
      el.setCustomValidity('Not available');
      el.setCustomValidity('');
      expect(el.validationMessage).toBe('Enter a date and time in the format MM/dd/yyyy hh:mm a.');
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
      expect(getButton(el)?.getAttribute('aria-label')).toBe('Choose date and time');
      expect(getButton(el)?.getAttribute('aria-expanded')).toBe('false');
    });

    it('should disable the picker button when the input is disabled or read only', async () => {
      const disabled = await setupWithPicker({ disabled: true });
      expect(getButton(disabled.el)?.hasAttribute('disabled')).toBe(true);
      const readonly = await setupWithPicker({ readonly: true });
      expect(getButton(readonly.el)?.hasAttribute('disabled')).toBe(true);
    });

    it('should open and close the picker when the picker button is clicked', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026 03:45 PM' });
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      expect(getButton(el)?.getAttribute('aria-expanded')).toBe('true');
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
      await type(el, '121020260345pm');
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
      expect(el.value).toBe('12/10/2026 03:45 PM');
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
    const getClear = (el: DatetimeInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="clear"]') ?? null;

    it('should not render the clear button by default', async () => {
      const { el } = await setup(html`<forge-datetime-input label="Date and time" value="01/15/2025 10:30 AM"></forge-datetime-input>`);
      expect(el.clear).toBe(false);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when there is no value', async () => {
      const { el } = await setup(html`<forge-datetime-input label="Date and time" clear></forge-datetime-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should render the clear button when clear is set and there is a value', async () => {
      const { el } = await setup(html`<forge-datetime-input label="Date and time" value="01/15/2025 10:30 AM" clear></forge-datetime-input>`);
      expect(getClear(el)).not.toBeNull();
    });

    it('should not render the clear button when disabled', async () => {
      const { el } = await setup(html`<forge-datetime-input label="Date and time" value="01/15/2025 10:30 AM" clear disabled></forge-datetime-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when readonly', async () => {
      const { el } = await setup(html`<forge-datetime-input label="Date and time" value="01/15/2025 10:30 AM" clear readonly></forge-datetime-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should remove the clear button when the input becomes disabled', async () => {
      const { el } = await setup(html`<forge-datetime-input label="Date and time" value="01/15/2025 10:30 AM" clear></forge-datetime-input>`);
      el.disabled = true;
      await el.updateComplete;
      expect(getClear(el)).toBeNull();
    });

    it('should clear the value, dispatch events, and focus the input when clicked', async () => {
      const { screen, el } = await setup(html`<forge-datetime-input label="Date and time" value="01/15/2025 10:30 AM" clear></forge-datetime-input>`);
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
      const { el } = await setup(html`<forge-datetime-input label="Field" autocomplete="off"></forge-datetime-input>`);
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

    it('should be invalid when the value is before min', async () => {
      const { el } = await setup(html`<forge-datetime-input min="2024-01-10T09:00" value="01/10/2024 08:00 AM"></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a date and time no earlier than 01/10/2024 09:00 AM.');
    });

    it('should be invalid when the value is after max', async () => {
      const { el } = await setup(html`<forge-datetime-input max="2024-01-10T09:00" value="01/10/2024 09:01 AM"></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a date and time no later than 01/10/2024 09:00 AM.');
    });

    it('should compare the date as well as the time', async () => {
      const { el } = await setup(html`<forge-datetime-input min="2024-01-10T09:00" max="2024-01-12T17:00" value="01/11/2024 07:00 AM"></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(true);
    });

    it('should accept a space instead of T in min and max', async () => {
      const { el } = await setup(html`<forge-datetime-input min="2024-01-10 09:00" value="01/10/2024 08:00 AM"></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(false);
    });

    it('should require the value to be a whole number of seconds from min', async () => {
      const { el } = await setup(html`<forge-datetime-input min="2024-01-10T09:00" step="1800" value="01/10/2024 09:15 AM"></forge-datetime-input>`);
      expect(el.checkValidity()).toBe(false);
      el.value = '01/10/2024 09:30 AM';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });
  });
});
