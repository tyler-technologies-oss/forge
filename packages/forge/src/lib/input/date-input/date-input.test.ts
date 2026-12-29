import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-lit';
import { getDateId } from '../../calendar/calendar-dom-utils.js';
import type { CalendarComponent } from '../../calendar/calendar.js';
import type { PopoverComponent } from '../../popover/popover.js';
import type { DateInputComponent } from './date-input.js';

import '../../calendar/calendar.js';
import './date-input.js';

const setup = async (
  template = html`<forge-date-input label="Date"></forge-date-input>`
): Promise<{ screen: ReturnType<typeof render>; el: DateInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-date-input') as DateInputComponent;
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
    <forge-date-input label="Date" value=${ifDefined(value)} format=${ifDefined(format)} ?disabled=${disabled} ?readonly=${readonly}>
      <forge-calendar slot="picker"></forge-calendar>
    </forge-date-input>
  `);
  await vi.waitFor(() => expect(result.el.shadowRoot?.querySelector('[part="picker-button"]')).not.toBeNull());
  return result;
};

const getControl = (el: DateInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getButton = (el: DateInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="picker-button"]') ?? null;
const getPopover = (el: DateInputComponent): PopoverComponent => el.shadowRoot?.querySelector('forge-popover') as PopoverComponent;
const getCalendar = (el: DateInputComponent): CalendarComponent => el.querySelector('forge-calendar') as CalendarComponent;

const type = async (el: DateInputComponent, text: string): Promise<void> => {
  await userEvent.click(getControl(el));
  await userEvent.keyboard(text);
  await el.updateComplete;
};

const waitForOpen = async (el: DateInputComponent, open = true): Promise<void> => {
  await vi.waitFor(() => expect(getPopover(el).open).toBe(open));
  await el.updateComplete;
};

const clickCalendarDate = (el: DateInputComponent, date: Date): void => {
  getCalendar(el)
    .shadowRoot?.querySelector<HTMLElement>(`#date-grid #${getDateId(date)}`)
    ?.click();
};

describe('DateInput', () => {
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
    const el = document.createElement('forge-date-input') as DateInputComponent;
    expect(el.format).toBe('MM/dd/yyyy');
    expect(el.value).toBe('');
    expect(el.valueAsDate).toBeNull();
  });

  describe('format', () => {
    it('should parse the value using the default format', async () => {
      const { el } = await setup(html`<forge-date-input value="12/10/2026"></forge-date-input>`);
      expect(el.valueAsDate).toEqual(new Date(2026, 11, 10));
    });

    it('should parse the value using a custom format', async () => {
      const { el } = await setup(html`<forge-date-input format="yyyy-MM-dd" value="2026-12-10"></forge-date-input>`);
      expect(el.valueAsDate).toEqual(new Date(2026, 11, 10));
    });

    it('should parse a value that uses month names', async () => {
      const { el } = await setup(html`<forge-date-input format="d MMM yyyy" value="10 Dec 2026"></forge-date-input>`);
      expect(el.valueAsDate).toEqual(new Date(2026, 11, 10));
    });

    it('should accept a value without padding when the format has a single letter', async () => {
      const { el } = await setup(html`<forge-date-input format="M/d/yyyy" value="01/05/2026"></forge-date-input>`);
      expect(el.valueAsDate).toEqual(new Date(2026, 0, 5));
    });

    it('should reformat the value when the format changes', async () => {
      const { el } = await setup(html`<forge-date-input value="12/10/2026"></forge-date-input>`);
      el.format = 'yyyy-MM-dd';
      await el.updateComplete;
      expect(el.value).toBe('2026-12-10');
      expect(getControl(el).value).toBe('2026-12-10');
    });

    it('should not reformat a partial date into a full date when the format changes', async () => {
      const { el } = await setup(html`<forge-date-input value="12/10"></forge-date-input>`);
      el.format = 'yyyy-MM-dd';
      await el.updateComplete;
      expect(el.valueAsDate).toBeNull();
    });

    it('should fall back to the default format when the format is invalid', async () => {
      const { el } = await setup(html`<forge-date-input format="yyyy 'MM" value="12/10/2026"></forge-date-input>`);
      expect(el.valueAsDate).toEqual(new Date(2026, 11, 10));
    });

    it('should not write the default format as an attribute', async () => {
      const { el } = await setup();
      expect(el.hasAttribute('format')).toBe(false);
    });
  });

  describe('value', () => {
    it('should format the date when valueAsDate is set', async () => {
      const { el } = await setup();
      el.valueAsDate = new Date(2026, 0, 5);
      await el.updateComplete;
      expect(el.value).toBe('01/05/2026');
      expect(getControl(el).value).toBe('01/05/2026');
    });

    it('should clear the value when valueAsDate is set to null', async () => {
      const { el } = await setup(html`<forge-date-input value="12/10/2026"></forge-date-input>`);
      el.valueAsDate = null;
      await el.updateComplete;
      expect(el.value).toBe('');
    });

    it('should update the value as the user types', async () => {
      const { el } = await setup();
      await type(el, '12/10/2026');
      expect(el.value).toBe('12/10/2026');
      expect(el.valueAsDate).toEqual(new Date(2026, 11, 10));
    });

    it('should return null for a partially typed date', async () => {
      const { el } = await setup();
      await type(el, '12/10');
      expect(el.valueAsDate).toBeNull();
    });

    it('should return null for a date that does not exist', async () => {
      const { el } = await setup(html`<forge-date-input value="02/31/2026"></forge-date-input>`);
      expect(el.valueAsDate).toBeNull();
    });

    it('should submit the value with the form', async () => {
      const { screen } = await setup(html`<form><forge-date-input name="due" value="12/10/2026"></forge-date-input></form>`);
      const form = screen.container.querySelector('form') as HTMLFormElement;
      expect(new FormData(form).get('due')).toBe('12/10/2026');
    });

    it('should restore the default value when the form is reset', async () => {
      const { screen, el } = await setup(html`<form><forge-date-input name="due" value="12/10/2026"></forge-date-input></form>`);
      el.valueAsDate = new Date(2027, 0, 1);
      await el.updateComplete;
      (screen.container.querySelector('form') as HTMLFormElement).reset();
      await el.updateComplete;
      expect(el.value).toBe('12/10/2026');
    });
  });

  describe('mask', () => {
    it('should insert separators as the user types', async () => {
      const { el } = await setup();
      await type(el, '12102026');
      expect(getControl(el).value).toBe('12/10/2026');
      expect(el.value).toBe('12/10/2026');
    });

    it('should show placeholder characters for the rest of the date while focused', async () => {
      const { el } = await setup();
      await type(el, '12');
      expect(getControl(el).value).toBe('12/__/____');
      expect(el.value).toBe('12/');
    });

    it('should show the placeholder characters as soon as the input is focused', async () => {
      const { el } = await setup();
      await userEvent.click(getControl(el));
      expect(getControl(el).value).toBe('__/__/____');
      expect(el.value).toBe('');
    });

    it('should remove the placeholder characters when the input loses focus', async () => {
      const { el } = await setup();
      await type(el, '12102026');
      await userEvent.tab();
      await el.updateComplete;
      expect(getControl(el).value).toBe('12/10/2026');
      expect(el.value).toBe('12/10/2026');
    });

    it('should clear an incomplete date when the input loses focus', async () => {
      const { el } = await setup();
      await type(el, '1210');
      await userEvent.tab();
      await el.updateComplete;
      expect(getControl(el).value).toBe('');
      expect(el.value).toBe('');
      expect(el.checkValidity()).toBe(true);
    });

    it('should dispatch input and change events when an incomplete date is cleared', async () => {
      const { el } = await setup();
      const onInput = vi.fn();
      const onChange = vi.fn();
      el.addEventListener('input', onInput);
      el.addEventListener('change', onChange);
      await type(el, '12');
      onInput.mockClear();
      onChange.mockClear();
      await userEvent.tab();
      await el.updateComplete;
      expect(onInput).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls.length).toBeGreaterThan(0);
    });

    it('should keep a complete date that does not exist when the input loses focus', async () => {
      const { el } = await setup();
      await type(el, '02312026');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.value).toBe('02/31/2026');
      expect(el.checkValidity()).toBe(false);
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
      el.value = '12/10';
      await el.updateComplete;
      expect(getControl(el).value).toBe('12/10/____');
    });

    it('should ignore characters that are not digits', async () => {
      const { el } = await setup();
      await type(el, '1a2b/1c0d2e0f2g6');
      expect(el.value).toBe('12/10/2026');
    });

    it('should not accept more characters than the format allows', async () => {
      const { el } = await setup();
      await type(el, '121020269999');
      expect(el.value).toBe('12/10/2026');
    });

    it('should limit the month to a valid month', async () => {
      const { el } = await setup();
      await type(el, '13');
      expect(el.value).not.toMatch(/^13/);
    });

    it('should pad a month that can only be a single digit', async () => {
      const { el } = await setup();
      await type(el, '5');
      expect(el.value).toBe('05/');
    });

    it('should limit the day to a valid day', async () => {
      const { el } = await setup();
      await type(el, '1245');
      expect(el.value).not.toMatch(/^12\/45/);
    });

    it('should apply the format that is set', async () => {
      const { el } = await setup(html`<forge-date-input format="yyyy-MM-dd"></forge-date-input>`);
      await type(el, '20261210');
      expect(el.value).toBe('2026-12-10');
    });

    it('should accept month names', async () => {
      const { el } = await setup(html`<forge-date-input format="d MMM yyyy"></forge-date-input>`);
      await type(el, '10dec2026');
      expect(el.value).toBe('10 Dec 2026');
      expect(el.valueAsDate).toEqual(new Date(2026, 11, 10));
    });

    it('should apply the new format when the format changes', async () => {
      const { el } = await setup();
      el.format = 'yyyy-MM-dd';
      await el.updateComplete;
      await type(el, '20261210');
      expect(el.value).toBe('2026-12-10');
    });

    it('should limit text to the date parts when the format also has time parts', async () => {
      const { el } = await setup(html`<forge-date-input format="yyyy-MM-dd HH:mm"></forge-date-input>`);
      await type(el, '202612101230');
      expect(el.value).toBe('2026-12-10');
    });

    it('should accept any text when the format has parts that cannot be masked', async () => {
      const { el } = await setup(html`<forge-date-input format="MMMMM d"></forge-date-input>`);
      await type(el, 'abc');
      expect(el.value).toBe('abc');
    });

    it('should limit programmatic values to the format', async () => {
      const { el } = await setup(html`<forge-date-input value="12/10/2026abc"></forge-date-input>`);
      expect(el.value).toBe('12/10/2026');
    });
  });

  describe('validation', () => {
    it('should be valid when empty', async () => {
      const { el } = await setup();
      expect(el.checkValidity()).toBe(true);
    });

    it('should be valid for a real date', async () => {
      const { el } = await setup(html`<forge-date-input value="12/10/2026"></forge-date-input>`);
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid for a partially entered date', async () => {
      const { el } = await setup(html`<forge-date-input value="12/10"></forge-date-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.customError).toBe(true);
      expect(el.validationMessage).toBe('Enter a date in the format MM/dd/yyyy.');
    });

    it('should be invalid for a date that does not exist', async () => {
      const { el } = await setup(html`<forge-date-input value="02/31/2026"></forge-date-input>`);
      expect(el.checkValidity()).toBe(false);
    });

    it('should become valid when the text is corrected', async () => {
      const { el } = await setup(html`<forge-date-input value="02/31/2026"></forge-date-input>`);
      el.value = '02/28/2026';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid when required and empty', async () => {
      const { el } = await setup(html`<forge-date-input required></forge-date-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
    });

    it('should show the validation message after the input is blurred', async () => {
      const { el } = await setup(html`<forge-date-input label="Date" value="02/31/2026"></forge-date-input>`);
      await userEvent.click(getControl(el));
      await userEvent.tab();
      await el.updateComplete;
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="support-text"]')?.textContent).toContain('Enter a date in the format MM/dd/yyyy.');
    });

    it('should keep a custom validity message set by the consumer', async () => {
      const { el } = await setup(html`<forge-date-input value="12/10/2026"></forge-date-input>`);
      el.setCustomValidity('Not available');
      await el.updateComplete;
      expect(el.validationMessage).toBe('Not available');
      el.setCustomValidity('');
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should report the invalid date message again after the custom validity is cleared', async () => {
      const { el } = await setup(html`<forge-date-input value="12/10"></forge-date-input>`);
      el.setCustomValidity('Not available');
      el.setCustomValidity('');
      expect(el.validationMessage).toBe('Enter a date in the format MM/dd/yyyy.');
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
      const { el } = await setup(html`<forge-date-input list="options"></forge-date-input>`);
      expect(el.shadowRoot?.querySelector('[part="list-icon"]')).not.toBeNull();
    });

    it('should render the picker button when a calendar is slotted later', async () => {
      const { el } = await setup();
      const calendar = document.createElement('forge-calendar');
      calendar.slot = 'picker';
      el.appendChild(calendar);
      await vi.waitFor(() => expect(getButton(el)).not.toBeNull());
    });

    it('should remove the picker button when the calendar is removed', async () => {
      const { el } = await setupWithPicker();
      getCalendar(el).remove();
      await vi.waitFor(() => expect(getButton(el)).toBeNull());
    });
  });

  describe('with a picker', () => {
    it('should render the picker button', async () => {
      const { el } = await setupWithPicker();
      expect(getButton(el)?.localName).toBe('forge-icon-button');
      expect(getButton(el)?.getAttribute('aria-label')).toBe('Choose date');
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

    it('should open the calendar when the picker button is clicked', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026' });
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      expect(getButton(el)?.getAttribute('aria-expanded')).toBe('true');
    });

    it('should close the calendar when the picker button is clicked again', async () => {
      const { el } = await setupWithPicker();
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el, false);
      expect(getButton(el)?.getAttribute('aria-expanded')).toBe('false');
    });

    it('should open the calendar when the down arrow key is pressed in the input', async () => {
      const { el } = await setupWithPicker();
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
    });

    it('should not open the calendar when the down arrow key is pressed with a modifier', async () => {
      const { el } = await setupWithPicker();
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
      expect(getPopover(el).open).toBe(false);
    });

    it('should not open the calendar with the down arrow key when read only', async () => {
      const { el } = await setupWithPicker({ readonly: true });
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      expect(getPopover(el).open).toBe(false);
    });

    it('should move focus into the calendar when it opens', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026' });
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
      await vi.waitFor(() => expect(document.activeElement).toBe(getCalendar(el)));
    });

    it('should show the typed date as selected in the calendar', async () => {
      const { el } = await setupWithPicker();
      await type(el, '12/10/2026');
      expect(getCalendar(el).value).toEqual(new Date(2026, 11, 10));
    });

    it('should clear the calendar selection when the input is cleared', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026' });
      el.value = '';
      await el.updateComplete;
      expect(getCalendar(el).value).toBeNull();
    });

    it('should select the date in the calendar when valueAsDate is set', async () => {
      const { el } = await setupWithPicker();
      el.valueAsDate = new Date(2027, 2, 4);
      await el.updateComplete;
      expect(getCalendar(el).value).toEqual(new Date(2027, 2, 4));
    });

    it('should update the value when a date is selected in the calendar', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026' });
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      clickCalendarDate(el, new Date(2026, 11, 15));
      await el.updateComplete;
      expect(el.value).toBe('12/15/2026');
      expect(getControl(el).value).toBe('12/15/2026');
    });

    it('should use the format when a date is selected in the calendar', async () => {
      const { el } = await setupWithPicker({ format: 'yyyy-MM-dd', value: '2026-12-10' });
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      clickCalendarDate(el, new Date(2026, 11, 15));
      await el.updateComplete;
      expect(el.value).toBe('2026-12-15');
    });

    it('should dispatch input and change events when a date is selected in the calendar', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026' });
      const onInput = vi.fn();
      const onChange = vi.fn();
      el.addEventListener('input', onInput);
      el.addEventListener('change', onChange);
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      clickCalendarDate(el, new Date(2026, 11, 15));
      await el.updateComplete;
      expect(onInput).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should close the calendar and focus the input when a date is selected', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026' });
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      clickCalendarDate(el, new Date(2026, 11, 15));
      await waitForOpen(el, false);
      await vi.waitFor(() => expect(el.shadowRoot?.activeElement).toBe(getControl(el)));
    });

    it('should keep the date selected when the selected date is chosen again', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026' });
      const onChange = vi.fn();
      el.addEventListener('change', onChange);
      await userEvent.click(getButton(el) as HTMLElement);
      await waitForOpen(el);
      clickCalendarDate(el, new Date(2026, 11, 10));
      await waitForOpen(el, false);
      expect(el.value).toBe('12/10/2026');
      expect(getCalendar(el).value).toEqual(new Date(2026, 11, 10));
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should close the calendar and focus the input when escape is pressed', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026' });
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
      await userEvent.keyboard('{Escape}');
      await waitForOpen(el, false);
      await vi.waitFor(() => expect(el.shadowRoot?.activeElement).toBe(getControl(el)));
    });

    it('should close the calendar when focus moves outside of the input', async () => {
      const { screen, el } = await setupWithPicker({ value: '12/10/2026' });
      const other = document.createElement('button');
      screen.container.appendChild(other);
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
      other.focus();
      await waitForOpen(el, false);
    });

    it('should close the calendar when the input becomes read only', async () => {
      const { el } = await setupWithPicker({ value: '12/10/2026' });
      el.showPicker();
      await waitForOpen(el);
      el.readonly = true;
      await el.updateComplete;
      await waitForOpen(el, false);
    });

    it('should open and close the calendar with showPicker and hidePicker', async () => {
      const { el } = await setupWithPicker();
      el.showPicker();
      await waitForOpen(el);
      el.hidePicker();
      await waitForOpen(el, false);
    });

    it('should not open the calendar with showPicker when disabled', async () => {
      const { el } = await setupWithPicker({ disabled: true });
      el.showPicker();
      expect(getPopover(el).open).toBe(false);
    });
  });

  describe('clear button', () => {
    const getClear = (el: DateInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="clear"]') ?? null;

    it('should not render the clear button by default', async () => {
      const { el } = await setup(html`<forge-date-input label="Date" value="01/15/2025"></forge-date-input>`);
      expect(el.clear).toBe(false);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when there is no value', async () => {
      const { el } = await setup(html`<forge-date-input label="Date" clear></forge-date-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should render the clear button when clear is set and there is a value', async () => {
      const { el } = await setup(html`<forge-date-input label="Date" value="01/15/2025" clear></forge-date-input>`);
      expect(getClear(el)).not.toBeNull();
    });

    it('should not render the clear button when disabled', async () => {
      const { el } = await setup(html`<forge-date-input label="Date" value="01/15/2025" clear disabled></forge-date-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when readonly', async () => {
      const { el } = await setup(html`<forge-date-input label="Date" value="01/15/2025" clear readonly></forge-date-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should remove the clear button when the input becomes disabled', async () => {
      const { el } = await setup(html`<forge-date-input label="Date" value="01/15/2025" clear></forge-date-input>`);
      el.disabled = true;
      await el.updateComplete;
      expect(getClear(el)).toBeNull();
    });

    it('should clear the value, dispatch events, and focus the input when clicked', async () => {
      const { screen, el } = await setup(html`<forge-date-input label="Date" value="01/15/2025" clear></forge-date-input>`);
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
      const { el } = await setup(html`<forge-date-input label="Field" autocomplete="off"></forge-date-input>`);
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

    it('should be invalid when the date is before min', async () => {
      const { el } = await setup(html`<forge-date-input min="2024-01-10" value="01/05/2024"></forge-date-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a date no earlier than 01/10/2024.');
    });

    it('should be invalid when the date is after max', async () => {
      const { el } = await setup(html`<forge-date-input max="2024-01-20" value="01/25/2024"></forge-date-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a date no later than 01/20/2024.');
    });

    it('should be valid on the min and max dates and between them', async () => {
      const { el } = await setup(html`<forge-date-input min="2024-01-10" max="2024-01-20" value="01/10/2024"></forge-date-input>`);
      expect(el.checkValidity()).toBe(true);
      el.value = '01/20/2024';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
      el.value = '01/15/2024';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should be valid when empty', async () => {
      const { el } = await setup(html`<forge-date-input min="2024-01-10" max="2024-01-20"></forge-date-input>`);
      expect(el.checkValidity()).toBe(true);
    });

    it('should accept Date objects for min and max', async () => {
      const { el } = await setup(html`<forge-date-input value="01/05/2024"></forge-date-input>`);
      el.min = new Date(2024, 0, 10);
      await el.updateComplete;
      expect(el.checkValidity()).toBe(false);
      el.min = new Date(2024, 0, 1);
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should ignore a min or max that is not a valid ISO date', async () => {
      const { el } = await setup(html`<forge-date-input min="01/10/2024" max="2024-02-31" value="05/05/2030"></forge-date-input>`);
      expect(el.checkValidity()).toBe(true);
    });

    it('should re-evaluate validity when min changes', async () => {
      const { el } = await setup(html`<forge-date-input min="2024-01-10" value="01/05/2024"></forge-date-input>`);
      expect(el.checkValidity()).toBe(false);
      el.min = null;
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should require the date to be a whole number of steps from min', async () => {
      const { el } = await setup(html`<forge-date-input min="2024-01-01" step="7" value="01/09/2024"></forge-date-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a date in steps of 7 days from 01/01/2024.');
      el.value = '01/08/2024';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should not constrain the date by step when step is not set', async () => {
      const { el } = await setup(html`<forge-date-input min="2024-01-01" value="01/09/2024"></forge-date-input>`);
      expect(el.checkValidity()).toBe(true);
    });

    it('should prefer a custom validity message', async () => {
      const { el } = await setup(html`<forge-date-input min="2024-01-10" value="01/05/2024"></forge-date-input>`);
      el.setCustomValidity('Blocked');
      expect(el.validationMessage).toBe('Blocked');
      el.setCustomValidity('');
      expect(el.validationMessage).toBe('Enter a date no earlier than 01/10/2024.');
    });
  });
});
