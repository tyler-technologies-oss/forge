import { describe, it, expect, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-lit';
import { html } from 'lit';
import 'temporal-polyfill/global';
import { Temporal } from 'temporal-polyfill';
import { LiveAnnouncer } from '@tylertech/forge-core';
import './index.js';
import {
  buildAnnouncement,
  buildSlotsFromRange,
  coerceValue,
  computePreset,
  formatDuration,
  formatSlotLabel,
  mergeDateAndTime,
  parseTimeString,
  timeFromDate,
  toLocalIsoString
} from './date-time-picker-utils.js';
import type { IDateTimePickerComponent } from './date-time-picker.js';
import type { IDateTimePickerChangeEventData, IDateTimePickerRange, ITimeSlot } from './date-time-picker-constants.js';
import type { DayOfWeek, ICalendarComponent, ICalendarDateSelectEventData } from '@tylertech/forge';

function getEl(container: ParentNode): IDateTimePickerComponent {
  return container.querySelector('forge-date-time-picker') as IDateTimePickerComponent;
}

async function ready(el: IDateTimePickerComponent): Promise<void> {
  await el.updateComplete;
  // One more tick so child custom elements upgrade.
  await new Promise(resolve => setTimeout(resolve, 0));
}

function getSlotButton(el: IDateTimePickerComponent, label: string): HTMLElement {
  return Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>('[role="option"]')).find(option => option.textContent?.trim() === label)!;
}

function getPresetButton(el: IDateTimePickerComponent, label: string): HTMLElement {
  return Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>('[part="preset"]')).find(preset => preset.textContent?.trim() === label)!;
}

function captureChanges(el: IDateTimePickerComponent): IDateTimePickerChangeEventData[] {
  const events: IDateTimePickerChangeEventData[] = [];
  el.addEventListener('forge-date-time-picker-change', e => events.push((e as CustomEvent<IDateTimePickerChangeEventData>).detail));
  return events;
}

describe('DateTimePicker / utils', () => {
  it('should parse 24-hour and 12-hour times and reject garbage when parsing a time string', () => {
    expect(parseTimeString('09:00')).toEqual({ hours: 9, minutes: 0, seconds: 0 });
    expect(parseTimeString('17:45:30')).toEqual({ hours: 17, minutes: 45, seconds: 30 });
    expect(parseTimeString('12:00 AM')).toEqual({ hours: 0, minutes: 0, seconds: 0 });
    expect(parseTimeString('12:00 PM')).toEqual({ hours: 12, minutes: 0, seconds: 0 });
    expect(parseTimeString('1:30 PM')).toEqual({ hours: 13, minutes: 30, seconds: 0 });
    expect(parseTimeString('not-a-time')).toBeNull();
    expect(parseTimeString('25:00')).toBeNull();
    expect(parseTimeString(null)).toBeNull();
  });

  it('should generate inclusive 15-minute steps when building slots from 09:00 to 10:00', () => {
    const slots = buildSlotsFromRange('09:00', '10:00', 15, false);
    expect(slots.map(s => s.value)).toEqual(['09:00', '09:15', '09:30', '09:45', '10:00']);
  });

  it('should return no slots when the range is inverted', () => {
    expect(buildSlotsFromRange('10:00', '09:00', 15, false)).toEqual([]);
  });

  it('should format 24-hour and 12-hour labels when formatting a slot', () => {
    expect(formatSlotLabel('14:30', 'en-US', true, false)).toMatch(/14:30/);
    expect(formatSlotLabel('14:30', 'en-US', false, false)).toMatch(/02:30\s*PM/i);
  });

  it('should return a date with the merged time when merging a date and time', () => {
    const date = new Date(2025, 5, 12);
    const merged = mergeDateAndTime(date, '10:30');
    expect(merged?.getHours()).toBe(10);
    expect(merged?.getMinutes()).toBe(30);
  });

  it('should extract a canonical time string when reading the time from a date', () => {
    expect(timeFromDate(new Date(2025, 0, 1, 7, 5), false)).toBe('07:05');
    expect(timeFromDate(new Date(2025, 0, 1, 7, 5, 9), true)).toBe('07:05:09');
  });

  it('should accept ISO strings when coercing a value in single mode', () => {
    const result = coerceValue('2025-06-12T10:30:00', 'single', false);
    expect(result).toBeInstanceOf(Date);
    expect((result as Date).getFullYear()).toBe(2025);
  });

  it('should accept a from and to object when coercing a value in range mode', () => {
    const result = coerceValue({ from: new Date(2025, 5, 12, 10, 30), to: new Date(2025, 5, 12, 12, 30) } as IDateTimePickerRange, 'range', false);
    expect(result).not.toBeNull();
    expect((result as IDateTimePickerRange).to.getHours()).toBe(12);
  });

  it('should strip seconds and milliseconds from a range when allow-seconds is false', () => {
    const result = coerceValue(
      { from: new Date(2025, 5, 12, 10, 30, 45, 123), to: new Date(2025, 5, 12, 12, 30, 59, 999) } as IDateTimePickerRange,
      'range',
      false
    );
    const range = result as IDateTimePickerRange;
    expect(range.from.getSeconds()).toBe(0);
    expect(range.from.getMilliseconds()).toBe(0);
    expect(range.to.getSeconds()).toBe(0);
    expect(range.to.getMilliseconds()).toBe(0);
  });

  it('should format a local datetime-local string when converting a date', () => {
    expect(toLocalIsoString(new Date(2025, 5, 12, 9, 5), false)).toBe('2025-06-12T09:05');
    expect(toLocalIsoString(new Date(2025, 5, 12, 9, 5, 7), true)).toBe('2025-06-12T09:05:07');
  });

  it('should accept a Temporal.PlainDateTime when coercing a value in single mode', () => {
    const result = coerceValue(Temporal.PlainDateTime.from('2025-06-12T10:30'), 'single', false);
    expect(result).toBeInstanceOf(Date);
    expect((result as Date).getHours()).toBe(10);
    expect((result as Date).getMinutes()).toBe(30);
  });

  it('should parse a date-only ISO string as local midnight, not UTC midnight', () => {
    const result = coerceValue('2026-06-29', 'single', false) as Date;
    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBe(new Date(2026, 5, 29).getTime());
    expect(result.getFullYear()).toBe(2026);
    expect(result.getMonth()).toBe(5);
    expect(result.getDate()).toBe(29);
    expect(result.getHours()).toBe(0);
  });

  it('should parse a timezone-less datetime-local string as local wall-clock time', () => {
    const result = coerceValue('2026-06-29T08:30', 'single', false) as Date;
    expect(result.getTime()).toBe(new Date(2026, 5, 29, 8, 30).getTime());
  });

  it('should keep the minutes component in formatDuration when days and hours are both present', () => {
    const result = formatDuration(new Date(2026, 5, 15, 9, 0), new Date(2026, 5, 16, 11, 30));
    expect(result).toMatch(/1\s*day/i);
    expect(result).toMatch(/2\s*hour/i);
    expect(result).toMatch(/30\s*minute/i);
  });

  it('should decompose a multi-day duration into days, hours, and minutes', () => {
    const result = formatDuration(new Date(2026, 5, 15, 9, 0), new Date(2026, 5, 18, 11, 45));
    expect(result).toMatch(/3\s*day/i);
    expect(result).toMatch(/2\s*hour/i);
    expect(result).toMatch(/45\s*minute/i);
  });
});

describe('DateTimePicker / rendering', () => {
  it('should instantiate with shadow DOM when created', async () => {
    const screen = render(html`<forge-date-time-picker></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.shadowRoot).not.toBeNull();
    expect(el.shadowRoot!.querySelector('forge-calendar')).not.toBeNull();
  });

  it('should render one forge-time-picker when time mode is single', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.shadowRoot!.querySelectorAll('forge-time-picker').length).toBe(1);
    expect(el.shadowRoot!.querySelector('[part~="slot-list"]')).toBeNull();
  });

  it('should render two forge-time-pickers in a range input wrapper when time mode is range', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.shadowRoot!.querySelectorAll('forge-time-picker').length).toBe(2);
    expect(el.shadowRoot!.querySelector('[part="time-inputs"]')).not.toBeNull();
  });

  it('should render a listbox of slot buttons when time mode is slots', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" min-time="09:00" max-time="10:00" step="15"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const listbox = el.shadowRoot!.querySelector('[role="listbox"]');
    expect(listbox).not.toBeNull();
    const options = listbox!.querySelectorAll('forge-button[role="option"]');
    expect(options.length).toBe(5);
  });

  it('should resolve auto orientation to horizontal for slots and vertical for range when orientation is auto', async () => {
    const screen = render(
      html`<forge-date-time-picker time-mode="slots"></forge-date-time-picker> <forge-date-time-picker time-mode="range"></forge-date-time-picker>`
    );
    const slotEl = screen.container.querySelectorAll('forge-date-time-picker')[0] as IDateTimePickerComponent;
    const rangeEl = screen.container.querySelectorAll('forge-date-time-picker')[1] as IDateTimePickerComponent;
    await ready(slotEl);
    await ready(rangeEl);
    expect(slotEl.matches(':state(horizontal)')).toBe(true);
    expect(rangeEl.matches(':state(vertical)')).toBe(true);
  });

  it('should use the explicit orientation when one is set', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" orientation="vertical"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.matches(':state(vertical)')).toBe(true);
    expect(el.matches(':state(horizontal)')).toBe(false);
  });

  it('should reflect the time mode as a custom state', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.matches(':state(time-single)')).toBe(true);

    el.timeMode = 'slots';
    await ready(el);
    expect(el.matches(':state(time-slots)')).toBe(true);
    expect(el.matches(':state(time-single)')).toBe(false);
  });

  it('should match the slot list height to the calendar as the calendar width changes', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const calendarSection = el.shadowRoot!.querySelector('[part="calendar-section"]') as HTMLElement;
    const slotList = el.shadowRoot!.querySelector('[part="slot-list"]') as HTMLElement;

    for (const width of ['260px', '400px']) {
      el.style.setProperty('--forge-date-time-picker-calendar-max-width', width);
      await vi.waitFor(() => {
        const calendarRect = calendarSection.getBoundingClientRect();
        const listRect = slotList.getBoundingClientRect();
        expect(Math.abs(listRect.height - calendarRect.height)).toBeLessThanOrEqual(1);
      });
    }
  });

  it('should render Today and Clear below the calendar and time controls without resizing the calendar', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const calendarSection = el.shadowRoot!.querySelector('[part="calendar-section"]') as HTMLElement;
    const initialHeight = calendarSection.getBoundingClientRect().height;

    el.todayButton = true;
    el.clearButton = true;
    await ready(el);

    const body = el.shadowRoot!.querySelector('[part="body"]') as HTMLElement;
    const actions = el.shadowRoot!.querySelector('[part="date-actions"]') as HTMLElement;
    expect(actions.querySelector('[part="today-button"]')).not.toBeNull();
    expect(actions.querySelector('[part="clear-button"]')).not.toBeNull();
    expect(actions.getBoundingClientRect().top).toBeGreaterThanOrEqual(body.getBoundingClientRect().bottom);
    expect(calendarSection.getBoundingClientRect().height).toBe(initialHeight);
  });

  it('should clear the value and emit a clear change when Clear is clicked', async () => {
    const screen = render(
      html`<forge-date-time-picker time-mode="single" clear-button .value=${new Date(2025, 5, 12, 9, 30) as any}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    (el.shadowRoot!.querySelector('[part="clear-button"]') as HTMLElement).click();
    await ready(el);

    expect(el.value).toBeNull();
    expect(events.at(-1)?.source).toBe('clear');
  });

  it('should not emit a change when Clear is clicked with nothing selected', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="single" clear-button></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    (el.shadowRoot!.querySelector('[part="clear-button"]') as HTMLElement).click();
    await ready(el);

    expect(events.length).toBe(0);
  });

  it('should select a slot once when Space is pressed on it', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" min-time="09:00" max-time="10:00" step="30"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    getSlotButton(el, '09:30 AM').focus();
    await userEvent.keyboard(' ');
    await ready(el);

    expect(events.filter(e => e.source === 'slot').length).toBe(1);
  });

  it('should let an explicit slot list max height exceed the calendar height when side-by-side', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" orientation="horizontal" step="5"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.style.setProperty('--forge-date-time-picker-slot-list-max-height', '600px');
    const calendarSection = el.shadowRoot!.querySelector('[part="calendar-section"]') as HTMLElement;
    const slotList = el.shadowRoot!.querySelector('[part="slot-list"]') as HTMLElement;
    await vi.waitFor(() => expect(slotList.getBoundingClientRect().height).toBeGreaterThan(calendarSection.getBoundingClientRect().height + 50));
  });

  it('should keep the slot list max height when orientation is vertical', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" orientation="vertical"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.style.setProperty('--forge-date-time-picker-slot-list-max-height', '150px');
    const slotList = el.shadowRoot!.querySelector('[part="slot-list"]') as HTMLElement;
    await vi.waitFor(() => expect(slotList.getBoundingClientRect().height).toBeLessThanOrEqual(150));
  });

  it('should honor an explicit slot list max height when side-by-side', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" orientation="horizontal"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.style.setProperty('--forge-date-time-picker-slot-list-max-height', '150px');
    const slotList = el.shadowRoot!.querySelector('[part="slot-list"]') as HTMLElement;
    await vi.waitFor(() => expect(slotList.getBoundingClientRect().height).toBeLessThanOrEqual(150));
  });

  it('should fit a short slot list to its content when side-by-side', async () => {
    const screen = render(
      html`<forge-date-time-picker time-mode="slots" orientation="horizontal" .slots=${[{ value: '09:00' }, { value: '09:30' }]}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const calendarSection = el.shadowRoot!.querySelector('[part="calendar-section"]') as HTMLElement;
    const slotList = el.shadowRoot!.querySelector('[part="slot-list"]') as HTMLElement;
    await vi.waitFor(() => expect(slotList.getBoundingClientRect().height).toBeLessThan(calendarSection.getBoundingClientRect().height / 2));
  });

  it('should match the slot list width to the calendar when orientation is vertical', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" orientation="vertical"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const calendarSection = el.shadowRoot!.querySelector('[part="calendar-section"]') as HTMLElement;
    const slotList = el.shadowRoot!.querySelector('[part="slot-list"]') as HTMLElement;
    expect(Math.abs(slotList.getBoundingClientRect().width - calendarSection.getBoundingClientRect().width)).toBeLessThanOrEqual(1);
  });

  for (const timeMode of ['single', 'range']) {
    it(`should not draw dividers in ${timeMode} time mode`, async () => {
      const screen = render(html`<forge-date-time-picker time-mode=${timeMode}></forge-date-time-picker>`);
      const el = getEl(screen.container);
      await ready(el);
      const timeSection = el.shadowRoot!.querySelector('[part="time-section"]') as HTMLElement;
      expect(getComputedStyle(timeSection).borderTopStyle).toBe('none');
      const footer = el.shadowRoot!.querySelector('[part="footer"]') as HTMLElement | null;
      if (footer) {
        expect(getComputedStyle(footer).borderTopStyle).toBe('none');
      }
    });
  }

  it('should hide the header slot when it is empty and show it when content is assigned', async () => {
    const screen = render(html`
      <forge-date-time-picker></forge-date-time-picker>
      <forge-date-time-picker><div slot="header">My header</div></forge-date-time-picker>
    `);
    const [emptyEl, populatedEl] = Array.from(screen.container.querySelectorAll('forge-date-time-picker')) as IDateTimePickerComponent[];
    await Promise.all([ready(emptyEl), ready(populatedEl)]);

    const emptyHeader = emptyEl.shadowRoot!.querySelector('slot[name="header"]') as HTMLSlotElement;
    const populatedHeader = populatedEl.shadowRoot!.querySelector('slot[name="header"]') as HTMLSlotElement;
    expect(emptyHeader.style.display).toBe('none');
    expect(populatedHeader.style.display).toBe('');
  });

  it('should expose the footer wrapper when show-footer is set and content fills a sub-slot', async () => {
    const screen = render(
      html`<forge-date-time-picker show-footer>
        <div slot="footer-end">My footer end</div>
      </forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const footer = el.shadowRoot!.querySelector('[part="footer"]') as HTMLElement;
    const footerEnd = footer.querySelector('[part="footer-end"]') as HTMLSlotElement;
    expect(footer).not.toBeNull();
    expect(footer.style.display).toBe('');
    expect(footerEnd.localName).toBe('slot');
    expect(getComputedStyle(footerEnd).gridColumnStart).toBe('3');
  });

  it('should hide the footer wrapper when show-footer is set without slotted content', async () => {
    const screen = render(html`<forge-date-time-picker show-footer></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const footer = el.shadowRoot!.querySelector('[part="footer"]') as HTMLElement;
    expect(footer.style.display).toBe('none');
  });

  it('should omit the footer wrapper when show-footer is not set', async () => {
    const screen = render(html`<forge-date-time-picker></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.shadowRoot!.querySelector('[part="footer"]')).toBeNull();
  });

  it('should apply mode, orientation, and presentation classes to the root element when rendered', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="single" orientation="vertical"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const root = el.shadowRoot!.querySelector('[part="root"]') as HTMLElement;
    expect(root.classList.contains('forge-date-time-picker')).toBe(true);
    expect(root.classList.contains('single')).toBe(true);
    expect(root.classList.contains('vertical')).toBe(true);
    expect(root.classList.contains('popover')).toBe(true);
    expect(root.classList.contains('sheet')).toBe(false);
  });
});

describe('DateTimePicker / selection + events', () => {
  it('should fire complete when a slot is clicked and the date is already set in slots mode', async () => {
    const initial = new Date(2025, 5, 12);
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        value-mode="date"
        min-time="09:00"
        max-time="10:00"
        step="15"
        .value=${initial as any}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    const slot = getSlotButton(el, '09:30 AM');
    slot.click();
    await ready(el);

    expect(events.length).toBeGreaterThan(0);
    const last = events[events.length - 1];
    expect(last.source).toBe('slot');
    expect(last.complete).toBe(true);
    expect((last.value as Date).getHours()).toBe(9);
    expect((last.value as Date).getMinutes()).toBe(30);
  });

  it('should use the consumer-provided slots when the slots property is set', async () => {
    const customSlots: ITimeSlot[] = [
      { value: '11:00', label: 'Eleven' },
      { value: '13:00', label: 'One PM', disabled: true }
    ];
    const screen = render(html`<forge-date-time-picker time-mode="slots"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    el.slots = customSlots;
    await ready(el);
    const buttons = el.shadowRoot!.querySelectorAll('forge-button[role="option"]');
    expect(buttons.length).toBe(2);
    expect(buttons[1].getAttribute('aria-disabled')).toBe('true');
  });

  it('should not select a slot when a disabled slot is clicked', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    el.slots = [{ value: '09:00' }, { value: '09:30', disabled: true }];
    el.value = new Date(2025, 5, 12);
    await ready(el);
    const events = captureChanges(el);
    const disabledBtn = getSlotButton(el, '09:30 AM');
    disabledBtn.click();
    await ready(el);
    const slotEvents = events.filter(e => e.source === 'slot');
    expect(slotEvents.length).toBe(0);
  });

  it('should clear the value and emit mode-change when the time mode changes', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    el.value = new Date(2025, 5, 12, 10, 30);
    await ready(el);
    const events = captureChanges(el);

    el.timeMode = 'range';
    await ready(el);
    await new Promise(r => queueMicrotask(r as any));

    const modeChange = events.find(e => e.source === 'mode-change');
    expect(modeChange).toBeDefined();
    expect(modeChange?.value).toBeNull();
    expect(el.value).toBeNull();
  });
});

describe('DateTimePicker / min-max enforcement', () => {
  it('should disable slots earlier than min when the active day is the min day', async () => {
    const min = new Date(2025, 5, 12, 9, 30);
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        min-time="09:00"
        max-time="10:00"
        step="15"
        .value=${new Date(2025, 5, 12) as any}
        .min=${min as any}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const slot0900 = getSlotButton(el, '09:00 AM');
    const slot0930 = getSlotButton(el, '09:30 AM');
    expect(slot0900.getAttribute('aria-disabled')).toBe('true');
    expect(slot0930.getAttribute('aria-disabled')).toBe('false');
  });

  it('should keep unavailable slots aria-disabled when re-enabled after being disabled', async () => {
    const min = new Date(2025, 5, 12, 9, 30);
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        min-time="09:00"
        max-time="10:00"
        step="15"
        .value=${new Date(2025, 5, 12) as any}
        .min=${min as any}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    el.disabled = true;
    await ready(el);
    el.disabled = false;
    await ready(el);
    const slot0900 = getSlotButton(el, '09:00 AM');
    const slot0930 = getSlotButton(el, '09:30 AM');
    expect(slot0900.getAttribute('aria-disabled')).toBe('true');
    expect(slot0930.getAttribute('aria-disabled')).toBe('false');
  });

  it('should clamp the single time-picker min to the min time of day when the active day is the boundary day', async () => {
    const min = new Date(2025, 5, 12, 14, 0);
    const screen = render(
      html`<forge-date-time-picker
        time-mode="single"
        min-time="09:00"
        max-time="20:00"
        .value=${new Date(2025, 5, 12) as any}
        .min=${min as any}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const timePicker = el.shadowRoot!.querySelector('forge-time-picker') as HTMLElement;
    expect(timePicker.getAttribute('min')).toBe('14:00');
  });
});

describe('DateTimePicker / slot list keyboard nav', () => {
  it('should move focus to the next slot when ArrowDown is pressed', async () => {
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        min-time="09:00"
        max-time="09:45"
        step="15"
        .value=${new Date(2025, 5, 12) as any}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const listbox = el.shadowRoot!.querySelector('[role="listbox"]') as HTMLElement;
    const first = el.shadowRoot!.querySelector('forge-button[role="option"]') as HTMLElement;
    first.focus();
    listbox.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await ready(el);
    const buttons = Array.from(el.shadowRoot!.querySelectorAll('forge-button[role="option"]')) as HTMLElement[];
    expect(document.activeElement === el).toBe(true);
    // Inside the shadow root, the focused descendant should be the second slot.
    expect(el.shadowRoot!.activeElement).toBe(buttons[1]);
  });

  it('should select the focused slot when Enter is pressed', async () => {
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        min-time="09:00"
        max-time="09:30"
        step="15"
        .value=${new Date(2025, 5, 12) as any}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);
    const second = el.shadowRoot!.querySelectorAll('forge-button[role="option"]')[1] as HTMLElement;
    second.focus();
    second.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await ready(el);
    expect(events.some(e => e.source === 'slot')).toBe(true);
  });
});

describe('DateTimePicker / form association', () => {
  it('should contribute the local date and time to form data when in single mode', async () => {
    const screen = render(
      html`<form>
        <forge-date-time-picker name="meeting"></forge-date-time-picker>
      </form>`
    );
    const form = screen.container.querySelector('form') as HTMLFormElement;
    const el = form.querySelector('forge-date-time-picker') as IDateTimePickerComponent;
    el.value = new Date(2025, 5, 12, 10, 30);
    await ready(el);
    const fd = new FormData(form);
    expect(fd.get('meeting')).toBe('2025-06-12T10:30');
  });

  it('should contribute name.from and name.to to form data when in range mode', async () => {
    const screen = render(
      html`<form>
        <forge-date-time-picker name="window" time-mode="range"></forge-date-time-picker>
      </form>`
    );
    const form = screen.container.querySelector('form') as HTMLFormElement;
    const el = form.querySelector('forge-date-time-picker') as IDateTimePickerComponent;
    el.value = {
      from: new Date(2025, 5, 12, 10, 30),
      to: new Date(2025, 5, 12, 12, 30)
    } as IDateTimePickerRange;
    await ready(el);
    const fd = new FormData(form);
    expect(fd.get('window.from')).toBe('2025-06-12T10:30');
    expect(fd.get('window.to')).toBe('2025-06-12T12:30');
  });

  it('should fail validity when required and empty and pass when a value is set', async () => {
    const screen = render(
      html`<form>
        <forge-date-time-picker name="meeting" required></forge-date-time-picker>
      </form>`
    );
    const el = screen.container.querySelector('forge-date-time-picker') as IDateTimePickerComponent;
    await ready(el);
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);

    el.value = new Date(2025, 5, 12, 10, 30);
    await ready(el);
    expect(el.checkValidity()).toBe(true);
  });

  it('should report a custom error when the range starts after it ends', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="range" required></forge-date-time-picker>`);
    const el = getEl(screen.container);
    el.value = {
      from: new Date(2025, 5, 12, 12, 30),
      to: new Date(2025, 5, 12, 10, 30)
    } as IDateTimePickerRange;
    await ready(el);
    expect(el.validity.customError).toBe(true);
  });

  it('should clear the value when the form is reset', async () => {
    const screen = render(
      html`<form>
        <forge-date-time-picker name="meeting"></forge-date-time-picker>
        <button type="reset">Reset</button>
      </form>`
    );
    const form = screen.container.querySelector('form') as HTMLFormElement;
    const el = form.querySelector('forge-date-time-picker') as IDateTimePickerComponent;
    el.value = new Date(2025, 5, 12, 10, 30);
    await ready(el);
    form.reset();
    await ready(el);
    expect(el.value).toBeNull();
  });
});

describe('DateTimePicker / value modes', () => {
  it('should expose the value as a Date when value mode is date', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = new Date(2025, 5, 12, 10, 30);
    await ready(el);
    expect(el.value).toBeInstanceOf(Date);
    expect((el.value as Date).getHours()).toBe(10);
  });

  it('should round-trip a local datetime-local string when value mode is iso', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="iso" time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = '2025-06-12T10:30';
    await ready(el);
    expect(el.value).toBe('2025-06-12T10:30');
  });

  it('should expose the value as a Temporal.PlainDateTime when value mode is temporal', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="temporal" time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = new Date(2025, 5, 12, 10, 30);
    await ready(el);
    const value = el.value as unknown as Temporal.PlainDateTime;
    expect(value.year).toBe(2025);
    expect(value.month).toBe(6);
    expect(value.day).toBe(12);
    expect(value.hour).toBe(10);
    expect(value.minute).toBe(30);
  });

  it('should accept a Temporal.PlainDateTime when value mode is temporal', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="temporal" time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = Temporal.PlainDateTime.from('2025-06-12T14:45');
    await ready(el);
    const value = el.value as unknown as Temporal.PlainDateTime;
    expect(value.hour).toBe(14);
    expect(value.minute).toBe(45);
  });
});

describe('DateTimePicker / accessibility', () => {
  it('should be accessible when rendered with defaults', async () => {
    const screen = render(html`<forge-date-time-picker></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    await expect(el).toBeAccessible();
  });

  it('should label calendar navigation buttons with default text when none is slotted', async () => {
    render(html`<forge-date-time-picker></forge-date-time-picker>`);
    await expect.element(page.getByRole('button', { name: 'Previous month' })).toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Next month' })).toBeInTheDocument();
  });

  it('should label calendar navigation buttons with slotted text when provided', async () => {
    render(
      html`<forge-date-time-picker>
        <span slot="previous-month-button-text">Mes anterior</span>
        <span slot="next-month-button-text">Mes siguiente</span>
      </forge-date-time-picker>`
    );
    await expect.element(page.getByRole('button', { name: 'Mes anterior' })).toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Mes siguiente' })).toBeInTheDocument();
  });

  it('should render the listbox with a role and aria-orientation when time mode is slots', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" min-time="09:00" max-time="10:00" step="15"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const listbox = el.shadowRoot!.querySelector('[role="listbox"]') as HTMLElement;
    expect(listbox.getAttribute('aria-orientation')).toBe('vertical');
  });

  it('should announce the value when a complete value changes', async () => {
    const announceSpy = vi.spyOn(LiveAnnouncer.instance, 'announce');
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        value-mode="date"
        min-time="09:00"
        max-time="10:00"
        step="15"
        .value=${new Date(2026, 5, 12)}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);

    announceSpy.mockClear();
    const slot = getSlotButton(el, '09:30 AM');
    slot.click();
    await ready(el);

    expect(announceSpy).toHaveBeenCalledWith(expect.stringMatching(/june.*12.*2026.*9:30.*am/i), 'polite');
    announceSpy.mockRestore();
  });

  it('should reflect the disabled attribute when disabled is set', async () => {
    const screen = render(html`<forge-date-time-picker disabled></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.disabled).toBe(true);
    expect(el.hasAttribute('disabled')).toBe(true);
  });
});

describe('DateTimePicker / overlay mode', () => {
  it('should render inline card when anchorElement is not set', async () => {
    const screen = render(html`<forge-date-time-picker></forge-date-time-picker>`);
    const el = screen.container.querySelector('forge-date-time-picker')!;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('forge-popover')).toBeNull();
    expect(el.shadowRoot!.querySelector('[part="root"]')).not.toBeNull();
  });

  it('should render card inside forge-popover when anchorElement is set', async () => {
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker></forge-date-time-picker>
      </div>
    `);
    const btn = screen.container.querySelector('button')!;
    const el = screen.container.querySelector('forge-date-time-picker')!;
    await el.updateComplete;
    el.anchorElement = btn;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('forge-popover')).not.toBeNull();
  });

  it('should open and close the popover via the open property', async () => {
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker></forge-date-time-picker>
      </div>
    `);
    const btn = screen.container.querySelector('button')!;
    const el = screen.container.querySelector('forge-date-time-picker')!;
    await el.updateComplete;
    el.anchorElement = btn;
    await el.updateComplete;
    el.open = true;
    await el.updateComplete;
    const overlay = el.shadowRoot!.querySelector('forge-popover') as HTMLElement & { open: boolean };
    expect(overlay.open).toBe(true);
    el.open = false;
    await el.updateComplete;
    await vi.waitFor(() => expect(overlay.open).toBe(false));
  });

  it('should emit forge-date-time-picker-open when opened', async () => {
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker></forge-date-time-picker>
      </div>
    `);
    const btn = screen.container.querySelector('button')!;
    const el = screen.container.querySelector('forge-date-time-picker')!;
    await el.updateComplete;
    el.anchorElement = btn;
    await el.updateComplete;
    const events: string[] = [];
    el.addEventListener('forge-date-time-picker-open', () => events.push('open'));
    el.open = true;
    await el.updateComplete;
    expect(events).toContain('open');
  });

  it('should emit forge-date-time-picker-close and set open=false on light dismiss', async () => {
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker></forge-date-time-picker>
        <div id="outside" style="position: fixed; right: 0; bottom: 0; width: 20px; height: 20px;"></div>
      </div>
    `);
    const btn = screen.container.querySelector('button')!;
    const el = screen.container.querySelector('forge-date-time-picker')!;
    await el.updateComplete;
    el.anchorElement = btn;
    await el.updateComplete;
    el.open = true;
    await el.updateComplete;
    const events: string[] = [];
    el.addEventListener('forge-date-time-picker-close', () => events.push('close'));
    await userEvent.click(screen.container.querySelector('#outside')!);
    await vi.waitFor(() => expect(el.open).toBe(false));
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(events).toEqual(['close']);
  });
});

describe('DateTimePicker / axis-aware value model', () => {
  it('should round-trip a scalar Date when date-mode and time-mode are single', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" time-mode="single" date-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const input = new Date(2026, 5, 9, 9, 0, 0);
    el.value = input;
    await ready(el);
    const result = el.value;
    expect(result).toBeInstanceOf(Date);
    expect((result as Date).getFullYear()).toBe(2026);
    expect((result as Date).getMonth()).toBe(5);
    expect((result as Date).getDate()).toBe(9);
    expect((result as Date).getHours()).toBe(9);
    expect((result as Date).getMinutes()).toBe(0);
  });

  it('should round-trip a same-day {from,to} when time-mode=range, date-mode=single', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" time-mode="range" date-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const from = new Date(2026, 5, 9, 9, 0, 0);
    const to = new Date(2026, 5, 9, 17, 0, 0);
    el.value = { from, to } as IDateTimePickerRange;
    await ready(el);
    const result = el.value as IDateTimePickerRange;
    expect(result).not.toBeNull();
    expect(result.from).toBeInstanceOf(Date);
    expect(result.to).toBeInstanceOf(Date);
    expect(result.from.getDate()).toBe(9);
    expect(result.to.getDate()).toBe(9);
    expect(result.from.getHours()).toBe(9);
    expect(result.to.getHours()).toBe(17);
  });

  it('should round-trip a multi-day {from,to} when date-mode=range, time-mode=range', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" time-mode="range" date-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const from = new Date(2026, 5, 9, 9, 0, 0);
    const to = new Date(2026, 5, 12, 17, 0, 0);
    el.value = { from, to } as IDateTimePickerRange;
    await ready(el);
    const result = el.value as IDateTimePickerRange;
    expect(result).not.toBeNull();
    expect(result.from).toBeInstanceOf(Date);
    expect(result.to).toBeInstanceOf(Date);
    expect(result.from.getDate()).toBe(9);
    expect(result.to.getDate()).toBe(12);
    expect(result.from.getHours()).toBe(9);
    expect(result.to.getHours()).toBe(17);
  });

  it('should round-trip a date-range with a single shared time when date-mode=range, time-mode=single', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" time-mode="single" date-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const from = new Date(2026, 5, 9, 9, 0, 0);
    const to = new Date(2026, 5, 12, 9, 0, 0);
    el.value = { from, to } as IDateTimePickerRange;
    await ready(el);
    const result = el.value as IDateTimePickerRange;
    expect(result).not.toBeNull();
    expect(result.from).toBeInstanceOf(Date);
    expect(result.to).toBeInstanceOf(Date);
    expect(result.from.getDate()).toBe(9);
    expect(result.to.getDate()).toBe(12);
    expect(result.from.getHours()).toBe(9);
    expect(result.to.getHours()).toBe(9);
  });
});

describe('DateTimePicker / per-endpoint time clamping', () => {
  it('should clamp the from-time but not the to-time against min time-of-day when the range spans multiple days', async () => {
    const min = new Date(2026, 5, 9, 9, 0);
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="range" value-mode="date" .min=${min as any}></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    el.value = {
      from: new Date(2026, 5, 9, 9, 0),
      to: new Date(2026, 5, 12, 8, 0)
    } as IDateTimePickerRange;
    await ready(el);

    expect(el.checkValidity()).toBe(true);

    el.value = {
      from: new Date(2026, 5, 9, 8, 0),
      to: new Date(2026, 5, 12, 8, 0)
    } as IDateTimePickerRange;
    await ready(el);

    expect(el.validity.rangeUnderflow).toBe(true);
  });

  it('should clamp the from-time to the min time-of-day but leave the to-time unclamped when to-date is after the min date', async () => {
    const min = new Date(2026, 5, 9, 14, 0);
    const screen = render(
      html`<forge-date-time-picker
        date-mode="range"
        time-mode="range"
        value-mode="date"
        min-time="06:00"
        max-time="22:00"
        .min=${min as any}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);

    el.value = {
      from: new Date(2026, 5, 9, 14, 0),
      to: new Date(2026, 5, 12, 8, 0)
    } as IDateTimePickerRange;
    await ready(el);

    const timePickers = el.shadowRoot!.querySelectorAll('forge-time-picker');
    expect(timePickers.length).toBe(2);
    const fromTimePicker = timePickers[0] as HTMLElement;
    const toTimePicker = timePickers[1] as HTMLElement;
    // The time-picker clamp derives from the `min` datetime only; `min-time` governs slot generation.
    expect(fromTimePicker.getAttribute('min')).toBe('14:00');
    expect(toTimePicker.getAttribute('min')).toBeNull();
  });

  it('should clamp the from-time field min to min time-of-day when from-date equals the min date', async () => {
    const min = new Date(2026, 5, 9, 9, 0);
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="range" value-mode="date" .min=${min as any}></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    el.value = {
      from: new Date(2026, 5, 9, 9, 0),
      to: new Date(2026, 5, 12, 17, 0)
    } as IDateTimePickerRange;
    await ready(el);

    const timePickers = el.shadowRoot!.querySelectorAll('forge-time-picker');
    expect(timePickers.length).toBe(2);
    const fromTimePicker = timePickers[0] as HTMLElement;
    expect(fromTimePicker.getAttribute('min')).toBe('09:00');
  });
});

describe('DateTimePicker / range-select calendar', () => {
  function dispatchCalendarSelect(el: IDateTimePickerComponent, detail: Partial<ICalendarDateSelectEventData>): void {
    const calendar = el.shadowRoot!.querySelector('forge-calendar')!;
    calendar.dispatchEvent(
      new CustomEvent<Partial<ICalendarDateSelectEventData>>('forge-calendar-date-select', {
        detail: { selected: false, type: 'date', ...detail } as ICalendarDateSelectEventData,
        bubbles: true,
        composed: true
      })
    );
  }

  it('should render the calendar in range mode when date-mode is range', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const calendar = el.shadowRoot!.querySelector('forge-calendar') as HTMLElement;
    expect(calendar.getAttribute('mode')).toBe('range');
    expect(calendar.hasAttribute('allow-single-date-range')).toBe(true);
  });

  it('should set only the from-date after the first range click when date-mode is range', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    const fromDate = new Date(2026, 5, 9);
    dispatchCalendarSelect(el, {
      date: fromDate,
      range: { from: fromDate },
      rangeSelectionState: 'from',
      selected: false
    } as Partial<ICalendarDateSelectEventData>);
    await ready(el);

    expect(events.length).toBeGreaterThan(0);
    const last = events[events.length - 1];
    expect(last.source).toBe('date');
    expect(last.value).toBeNull();
    expect(last.complete).toBe(false);
  });

  it('should produce a {from,to} with distinct dates after the second range click when date-mode is range and time-mode is range', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="range" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    const fromDate = new Date(2026, 5, 9);
    const toDate = new Date(2026, 5, 12);

    el.value = {
      from: new Date(2026, 5, 9, 9, 0),
      to: new Date(2026, 5, 12, 17, 0)
    } as IDateTimePickerRange;
    await ready(el);

    const events = captureChanges(el);
    dispatchCalendarSelect(el, {
      date: fromDate,
      range: { from: fromDate },
      rangeSelectionState: 'from',
      selected: false
    } as Partial<ICalendarDateSelectEventData>);
    await ready(el);

    dispatchCalendarSelect(el, {
      date: toDate,
      range: { from: fromDate, to: toDate },
      rangeSelectionState: 'to',
      selected: false
    } as Partial<ICalendarDateSelectEventData>);
    await ready(el);

    const last = events[events.length - 1];
    expect(last.source).toBe('date');
    const value = last.value as IDateTimePickerRange;
    expect(value).not.toBeNull();
    expect(value.from).toBeInstanceOf(Date);
    expect(value.to).toBeInstanceOf(Date);
    expect(value.from.getDate()).not.toBe(value.to.getDate());
  });

  it('should keep single-date selection working when date-mode is single', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="single" time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const calendar = el.shadowRoot!.querySelector('forge-calendar') as HTMLElement;
    expect(calendar.getAttribute('mode')).toBe('single');

    const events = captureChanges(el);
    const selectedDate = new Date(2026, 5, 9);
    dispatchCalendarSelect(el, {
      date: selectedDate,
      selected: false
    } as Partial<ICalendarDateSelectEventData>);
    await ready(el);

    expect(events.length).toBeGreaterThan(0);
    const last = events[events.length - 1];
    expect(last.source).toBe('date');
    expect(last.date).not.toBeNull();
    expect(last.date!.getDate()).toBe(9);
  });
});

describe('DateTimePicker / range commit (T-P5)', () => {
  function dispatchCalendarSelect(el: IDateTimePickerComponent, detail: Partial<ICalendarDateSelectEventData>): void {
    const calendar = el.shadowRoot!.querySelector('forge-calendar')!;
    calendar.dispatchEvent(
      new CustomEvent<Partial<ICalendarDateSelectEventData>>('forge-calendar-date-select', {
        detail: { selected: false, type: 'date', ...detail } as ICalendarDateSelectEventData,
        bubbles: true,
        composed: true
      })
    );
  }

  async function selectRangeDates(el: IDateTimePickerComponent, fromDate: Date, toDate: Date): Promise<void> {
    dispatchCalendarSelect(el, {
      date: fromDate,
      range: { from: fromDate },
      rangeSelectionState: 'from',
      selected: false
    } as Partial<ICalendarDateSelectEventData>);
    await ready(el);
    dispatchCalendarSelect(el, {
      date: toDate,
      range: { from: fromDate, to: toDate },
      rangeSelectionState: 'to',
      selected: false
    } as Partial<ICalendarDateSelectEventData>);
    await ready(el);
  }

  it('should emit a change for each range date selection when date-mode is range', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = { from: new Date(2026, 5, 1, 9, 0), to: new Date(2026, 5, 3, 9, 0) } as IDateTimePickerRange;
    await ready(el);
    const events = captureChanges(el);

    await selectRangeDates(el, new Date(2026, 5, 9), new Date(2026, 5, 12));

    expect(events.map(e => e.source)).toEqual(['date', 'date']);
    expect(events[0].date?.getDate()).toBe(9);
    expect(events[0].complete).toBe(false);
    expect(events[1].complete).toBe(true);
    const value = el.value as IDateTimePickerRange;
    expect(value.from.getDate()).toBe(9);
    expect(value.to.getDate()).toBe(12);
  });

  it('should update the value immediately when a complete range is selected in range time mode', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="range" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = { from: new Date(2026, 5, 1, 9, 0), to: new Date(2026, 5, 3, 17, 0) } as IDateTimePickerRange;
    await ready(el);

    await selectRangeDates(el, new Date(2026, 5, 9), new Date(2026, 5, 12));

    const value = el.value as IDateTimePickerRange;
    expect(value.from.getDate()).toBe(9);
    expect(value.from.getHours()).toBe(9);
    expect(value.to.getDate()).toBe(12);
    expect(value.to.getHours()).toBe(17);
  });

  it('should set the value when a date range is selected before any time is chosen', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    await selectRangeDates(el, new Date(2026, 5, 9), new Date(2026, 5, 12));

    const value = el.value as IDateTimePickerRange;
    expect(value.from).toEqual(new Date(2026, 5, 9, 9, 0));
    expect(value.to).toEqual(new Date(2026, 5, 12, 9, 0));
    expect(events.at(-1)?.complete).toBe(true);
  });

  it('should default to min and max time when a date range is selected in range time mode', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="range" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    await selectRangeDates(el, new Date(2026, 5, 9), new Date(2026, 5, 12));

    const value = el.value as IDateTimePickerRange;
    expect(value.from).toEqual(new Date(2026, 5, 9, 9, 0));
    expect(value.to).toEqual(new Date(2026, 5, 12, 17, 0));
  });

  it('should navigate the calendar to the month of an externally set value', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    el.value = new Date(2022, 1, 20, 22, 50);
    await ready(el);

    const calendar = el.shadowRoot!.querySelector('forge-calendar') as ICalendarComponent;
    expect(calendar.month).toBe(1);
    expect(calendar.year).toBe(2022);
  });

  it('should match consumer slots without seconds when allow-seconds is set', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" allow-seconds></forge-date-time-picker>`);
    const el = getEl(screen.container);
    el.slots = [{ value: '09:00' }];
    await ready(el);

    expect(el.isTimeSlotAvailable(new Date(2026, 5, 9, 9, 0, 0))).toBe(true);
    expect(el.isTimeSlotAvailable(new Date(2026, 5, 9, 9, 30, 0))).toBe(false);
  });

  it('should clear a range immediately when Clear is clicked', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="range" value-mode="date" clear-button></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = { from: new Date(2026, 5, 1, 9, 0), to: new Date(2026, 5, 3, 17, 0) } as IDateTimePickerRange;
    await ready(el);
    const events = captureChanges(el);

    (el.shadowRoot!.querySelector('[part="clear-button"]') as HTMLElement).click();
    await ready(el);

    expect(el.value).toBeNull();
    expect(events.map(e => e.source)).toEqual(['clear']);
  });

  it('should keep single+single mode emitting live (regression)', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="single" time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    const selectedDate = new Date(2026, 5, 9);
    dispatchCalendarSelect(el, {
      date: selectedDate,
      selected: false
    } as Partial<ICalendarDateSelectEventData>);
    await ready(el);

    expect(events.length).toBeGreaterThan(0);
    expect(events[0].source).toBe('date');
  });

  it('should render slotted footer actions in range mode when show-footer is set', async () => {
    const screen = render(html`
      <forge-date-time-picker date-mode="range" time-mode="range" value-mode="date" show-footer>
        <forge-button slot="footer-end">Continue</forge-button>
      </forge-date-time-picker>
    `);
    const el = getEl(screen.container);
    await ready(el);

    expect(el.shadowRoot!.querySelector('slot[name="footer-end"]')).not.toBeNull();
  });
});

describe('DateTimePicker / presets utils (T-P6)', () => {
  it("should return today's date at midnight when preset id is 'today'", () => {
    const now = new Date(2026, 5, 15, 14, 30);
    const { from, to } = computePreset('today', now, 0);
    expect(from.getHours()).toBe(0);
    expect(from.getMinutes()).toBe(0);
    expect(from.getDate()).toBe(15);
    expect(from.getMonth()).toBe(5);
    expect(to.getDate()).toBe(15);
    expect(to.getHours()).toBe(0);
  });

  it("should return start-of-week to end-of-week when preset id is 'this-week' (respecting firstDayOfWeek)", () => {
    // June 15, 2026 is a Monday
    const now = new Date(2026, 5, 15);
    // firstDayOfWeek = 1 (Monday): week starts on Monday Jun 15, ends Sunday Jun 21
    const { from, to } = computePreset('this-week', now, 1);
    expect(from.getDate()).toBe(15);
    expect(to.getDate()).toBe(21);
    expect(from.getHours()).toBe(0);
    expect(to.getHours()).toBe(0);
    // firstDayOfWeek = 0 (Sunday): week starts on Sunday Jun 14, ends Saturday Jun 20
    const { from: from0, to: to0 } = computePreset('this-week', now, 0);
    expect(from0.getDate()).toBe(14);
    expect(to0.getDate()).toBe(20);
  });

  it("should return today to today+6 when preset id is 'next-7-days'", () => {
    const now = new Date(2026, 5, 15, 10, 0);
    const { from, to } = computePreset('next-7-days', now, 0);
    expect(from.getDate()).toBe(15);
    expect(to.getDate()).toBe(21);
    expect(from.getHours()).toBe(0);
    expect(to.getHours()).toBe(0);
  });

  it("should return first-to-last day of month when preset id is 'this-month'", () => {
    const now = new Date(2026, 5, 15);
    const { from, to } = computePreset('this-month', now, 0);
    expect(from.getDate()).toBe(1);
    expect(from.getMonth()).toBe(5);
    expect(to.getDate()).toBe(30);
    expect(to.getMonth()).toBe(5);
    expect(from.getHours()).toBe(0);
    expect(to.getHours()).toBe(0);
  });

  it('should return empty string when to is before from in formatDuration', () => {
    const from = new Date(2026, 5, 15, 12, 0);
    const to = new Date(2026, 5, 15, 10, 0);
    expect(formatDuration(from, to)).toBe('');
  });

  it('should return singular form for 1 day in formatDuration', () => {
    const from = new Date(2026, 5, 15, 0, 0);
    const to = new Date(2026, 5, 16, 0, 0);
    const result = formatDuration(from, to);
    expect(result).toMatch(/1\s*day/i);
  });

  it('should return days and hours in formatDuration for multi-day range', () => {
    const from = new Date(2026, 5, 15, 0, 0);
    const to = new Date(2026, 5, 18, 8, 0);
    const result = formatDuration(from, to);
    expect(result).toMatch(/3\s*days?/i);
    expect(result).toMatch(/8\s*hours?/i);
  });
});

describe('DateTimePicker / presets sidebar (T-P6)', () => {
  it('should render the presets sidebar when date-mode is range', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const presetsDiv = el.shadowRoot!.querySelector('[part~="presets"]');
    expect(presetsDiv).not.toBeNull();
    const presetBtns = el.shadowRoot!.querySelectorAll('[part~="preset"]');
    expect(presetBtns.length).toBe(4);
  });

  it('should not render the presets sidebar when presets attribute is false', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" no-presets></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const presetsDiv = el.shadowRoot!.querySelector('[part~="presets"]');
    expect(presetsDiv).toBeNull();
  });

  it('should fill both date endpoints when a preset is clicked', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="range" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    el.value = {
      from: new Date(2026, 5, 1, 9, 0),
      to: new Date(2026, 5, 1, 17, 0)
    } as IDateTimePickerRange;
    await ready(el);

    const todayBtn = getPresetButton(el, 'Next 7 days');
    expect(todayBtn).not.toBeNull();

    const events = captureChanges(el);
    todayBtn.click();
    await ready(el);

    expect(events.length).toBeGreaterThan(0);
    const last = events[events.length - 1];
    expect(last.source).toBe('preset');
    const value = last.value as IDateTimePickerRange;
    expect(value).not.toBeNull();
    expect(value.from).toBeInstanceOf(Date);
    expect(value.to).toBeInstanceOf(Date);
    const today = new Date();
    expect(value.from.getDate()).toBe(today.getDate());
  });

  it('should render a duration summary when a complete range is staged', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    el.value = {
      from: new Date(2026, 5, 9, 9, 0),
      to: new Date(2026, 5, 12, 9, 0)
    } as IDateTimePickerRange;
    await ready(el);

    const durationEl = el.shadowRoot!.querySelector('[part~="duration"]') as HTMLElement;
    expect(durationEl).not.toBeNull();
    expect(durationEl.textContent).toMatch(/day/i);
  });

  it('should commit a preset range immediately on a fresh picker with no prior time', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    const presetBtn = getPresetButton(el, 'Today');
    expect(presetBtn).not.toBeNull();

    presetBtn.click();
    await ready(el);

    expect(events.map(e => e.source)).toEqual(['preset']);
    expect(el.value).not.toBeNull();
  });

  it('should render the preset range in the calendar, time inputs, and duration when a preset is clicked', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="range" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    getPresetButton(el, 'Next 7 days').click();
    await ready(el);

    const calendar = el.shadowRoot!.querySelector('forge-calendar') as ICalendarComponent;
    const calendarRange = calendar.value as { from?: Date; to?: Date };
    const value = el.value as IDateTimePickerRange;
    expect(calendarRange.from?.getDate()).toBe(value.from.getDate());
    expect(calendarRange.to?.getDate()).toBe(value.to.getDate());
    const times = Array.from(el.shadowRoot!.querySelectorAll('forge-time-picker')).map(picker => picker.value);
    expect(times).toEqual(['09:00', '17:00']);
    const duration = el.shadowRoot!.querySelector('[part="duration"]') as HTMLElement;
    expect(duration.textContent).toMatch(/day/i);
    expect(duration.closest('[part="time-section"]')).not.toBeNull();
  });

  it('should show only the selected preset as a pressed filled button', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(getPresetButton(el, 'This week').getAttribute('aria-pressed')).toBe('false');

    getPresetButton(el, 'This week').click();
    await ready(el);

    const thisWeek = getPresetButton(el, 'This week');
    const today = getPresetButton(el, 'Today');
    expect(thisWeek.getAttribute('variant')).toBe('filled');
    expect(thisWeek.getAttribute('aria-pressed')).toBe('true');
    expect(today.getAttribute('variant')).toBe('text');
    expect(today.getAttribute('aria-pressed')).toBe('false');
  });

  it('should press the clicked preset when two presets cover the same range', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    el.firstDayOfWeek = new Date().getDay() as DayOfWeek;
    await ready(el);

    getPresetButton(el, 'Next 7 days').click();
    await ready(el);

    expect(getPresetButton(el, 'Next 7 days').getAttribute('aria-pressed')).toBe('true');
    expect(getPresetButton(el, 'This week').getAttribute('aria-pressed')).toBe('false');
  });

  it('should not apply a preset when readonly', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" readonly></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    const preset = getPresetButton(el, 'Today');
    expect(preset.hasAttribute('disabled')).toBe(true);
    preset.click();
    await ready(el);

    expect(events.length).toBe(0);
    expect(el.value).toBeNull();
  });

  it('should deselect the preset when the calendar range no longer matches it', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    getPresetButton(el, 'This week').click();
    await ready(el);

    el.value = { from: new Date(2020, 0, 1, 9, 0), to: new Date(2020, 0, 3, 9, 0) } as IDateTimePickerRange;
    await ready(el);

    expect(getPresetButton(el, 'This week').getAttribute('aria-pressed')).toBe('false');
  });

  it('should expose the presets container as a labeled group', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    const presetsDiv = el.shadowRoot!.querySelector('[part~="presets"]') as HTMLElement;
    expect(presetsDiv).not.toBeNull();
    expect(presetsDiv.getAttribute('role')).toBe('group');
    expect(presetsDiv.getAttribute('aria-label')).toBe('Quick date ranges');
  });

  it('should display the duration for a complete range', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    el.value = {
      from: new Date(2026, 5, 9, 9, 0),
      to: new Date(2026, 5, 12, 9, 0)
    } as IDateTimePickerRange;
    await ready(el);

    const durationEl = el.shadowRoot!.querySelector('[part~="duration"]') as HTMLElement;
    expect(durationEl).not.toBeNull();
    expect(durationEl.textContent).toMatch(/3\s*days?/i);
  });
});

describe('DateTimePicker / review fixes', () => {
  function dispatchCalendarSelect(el: IDateTimePickerComponent, detail: Partial<ICalendarDateSelectEventData>): void {
    const calendar = el.shadowRoot!.querySelector('forge-calendar')!;
    calendar.dispatchEvent(
      new CustomEvent<Partial<ICalendarDateSelectEventData>>('forge-calendar-date-select', {
        detail: { selected: false, type: 'date', ...detail } as ICalendarDateSelectEventData,
        bubbles: true,
        composed: true
      })
    );
  }

  it('should expose boolean properties as custom states without reflecting attributes', async () => {
    const screen = render(html`<forge-date-time-picker></forge-date-time-picker>`);
    const el = getEl(screen.container);
    el.summary = true;
    el.disabled = true;
    el.readonly = true;
    await ready(el);

    expect(el.matches(':state(summary)')).toBe(true);
    expect(el.matches(':state(disabled)')).toBe(true);
    expect(el.matches(':state(readonly)')).toBe(true);
    expect(el.hasAttribute('summary')).toBe(false);
    expect(el.hasAttribute('disabled')).toBe(false);
    expect(el.hasAttribute('readonly')).toBe(false);
  });

  it('should keep the summary width static when a date is selected', async () => {
    const screen = render(html`<forge-date-time-picker summary></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    const summary = el.shadowRoot!.querySelector('[part="summary"]') as HTMLElement;
    const initialWidth = summary.getBoundingClientRect().width;

    dispatchCalendarSelect(el, { date: new Date(2026, 8, 30) });
    await ready(el);

    expect(initialWidth).toBeGreaterThan(0);
    const selectedSummary = el.shadowRoot!.querySelector('[part="summary"]') as HTMLElement;
    expect(selectedSummary.getBoundingClientRect().width).toBe(initialWidth);
  });

  it('should not announce "cleared" when a calendar date is selected before a time', async () => {
    const announceSpy = vi.spyOn(LiveAnnouncer.instance, 'announce');
    const screen = render(html`<forge-date-time-picker time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    announceSpy.mockClear();
    dispatchCalendarSelect(el, { date: new Date(2026, 5, 12), selected: false } as Partial<ICalendarDateSelectEventData>);
    await ready(el);

    expect(announceSpy).not.toHaveBeenCalled();
    announceSpy.mockRestore();
  });

  it('should not leave the embedded time-picker clamped to the slot-generation defaults', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="single"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const timePicker = el.shadowRoot!.querySelector('forge-time-picker') as HTMLElement;
    expect(timePicker.getAttribute('min')).toBeNull();
    expect(timePicker.getAttribute('max')).toBeNull();
  });

  it('should collapse an asymmetric range to a single shared time when date-mode=range and time-mode=single', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = { from: new Date(2026, 5, 9, 9, 0), to: new Date(2026, 5, 12, 17, 0) } as IDateTimePickerRange;
    await ready(el);
    const v = el.value as IDateTimePickerRange;
    expect(v.from.getDate()).toBe(9);
    expect(v.to.getDate()).toBe(12);
    expect(v.from.getHours()).toBe(9);
    expect(v.to.getHours()).toBe(9);
  });

  it('should report a date-oriented message when a reversed date range is set in date-mode=range, time-mode=single', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = { from: new Date(2026, 5, 12, 9, 0), to: new Date(2026, 5, 9, 9, 0) } as IDateTimePickerRange;
    await ready(el);
    expect(el.validity.customError).toBe(true);
    expect(el.validationMessage).toMatch(/date/i);
    expect(el.validationMessage).not.toMatch(/time/i);
  });

  it('should keep disabled slots focusable and perceivable via keyboard navigation', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    el.slots = [{ value: '09:00' }, { value: '09:30', disabled: true }, { value: '10:00' }];
    el.value = new Date(2026, 5, 12);
    await ready(el);
    const listbox = el.shadowRoot!.querySelector('[role="listbox"]') as HTMLElement;
    const first = el.shadowRoot!.querySelector('forge-button[role="option"]') as HTMLElement;
    first.focus();
    listbox.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await ready(el);
    const disabledSlot = getSlotButton(el, '09:30 AM');
    expect(el.shadowRoot!.activeElement).toBe(disabledSlot);
    expect(disabledSlot.getAttribute('aria-disabled')).toBe('true');
    expect(disabledSlot.hasAttribute('disabled')).toBe(false);
  });

  it('should present the mobile bottom sheet as inline-modal (not native modal) so nested time dropdowns stay interactive', async () => {
    await page.viewport(390, 800);
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker></forge-date-time-picker>
      </div>
    `);
    const el = screen.container.querySelector('forge-date-time-picker') as IDateTimePickerComponent;
    const btn = screen.container.querySelector('button')!;
    await el.updateComplete;
    el.anchorElement = btn;
    el.open = true;
    await ready(el);
    const sheet = el.shadowRoot!.querySelector('forge-bottom-sheet');
    expect(sheet).not.toBeNull();
    // A native `modal` dialog would make the time-picker's dropdown popover (rendered at body level)
    // inert; `inline-modal` keeps the scrim while leaving the dropdown interactive.
    expect(sheet!.getAttribute('mode')).toBe('inline-modal');
  });

  it('should expose dialog semantics on the picker card when used as an anchored overlay', async () => {
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker></forge-date-time-picker>
      </div>
    `);
    const btn = screen.container.querySelector('button')!;
    const el = screen.container.querySelector('forge-date-time-picker')!;
    await el.updateComplete;
    el.anchorElement = btn;
    await el.updateComplete;
    const root = el.shadowRoot!.querySelector('[part="root"]') as HTMLElement;
    expect(root.getAttribute('role')).toBe('dialog');
    expect(root.getAttribute('aria-label')).toBeTruthy();
  });
});

describe('DateTimePicker / review round 2', () => {
  function dispatchCalendarSelect(el: IDateTimePickerComponent, detail: Partial<ICalendarDateSelectEventData>): void {
    el.shadowRoot!.querySelector('forge-calendar')!.dispatchEvent(
      new CustomEvent('forge-calendar-date-select', {
        detail: { selected: false, type: 'date', ...detail },
        bubbles: true,
        composed: true
      })
    );
  }

  function getPopover(el: IDateTimePickerComponent): HTMLElement & { open: boolean; anchorElement: HTMLElement | null } {
    return el.shadowRoot!.querySelector('forge-popover') as HTMLElement & { open: boolean; anchorElement: HTMLElement | null };
  }

  it('should announce both dates and times when a range spans multiple days', () => {
    const text = buildAnnouncement({ from: new Date(2026, 5, 1, 9, 0), to: new Date(2026, 5, 7, 17, 0) }, 'en-US', false, false);
    expect(text).toMatch(/^Selected Monday, June 1, 2026 at 0?9:00\sAM to Sunday, June 7, 2026 at 0?5:00\sPM\.$/);
  });

  it('should announce one date with a time range when a range falls on the same day', () => {
    const text = buildAnnouncement({ from: new Date(2026, 5, 1, 9, 0), to: new Date(2026, 5, 1, 17, 0) }, 'en-US', false, false);
    expect(text).toMatch(/^Selected Monday, June 1, 2026 from 0?9:00\sAM to 0?5:00\sPM\.$/);
  });

  it('should anchor the popover to the element referenced by the anchor attribute', async () => {
    const screen = render(html`
      <div>
        <button id="dtp-anchor">Open</button>
        <forge-date-time-picker anchor="dtp-anchor"></forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    await ready(el);

    const popover = getPopover(el);
    expect(popover).not.toBeNull();
    expect(popover.anchorElement).toBe(screen.container.querySelector('#dtp-anchor'));
    expect(el.shadowRoot!.querySelector('[part="root"]')!.getAttribute('role')).toBe('dialog');
  });

  it('should render as a popover and anchor once a late anchor element is added', async () => {
    const screen = render(html`<div><forge-date-time-picker anchor="dtp-late-anchor"></forge-date-time-picker></div>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(getPopover(el)).not.toBeNull();

    const button = document.createElement('button');
    button.id = 'dtp-late-anchor';
    screen.container.firstElementChild!.append(button);
    el.open = true;
    await ready(el);

    expect(getPopover(el).anchorElement).toBe(button);
  });

  it('should keep the calendar from taking focus when focus is called while an anchored picker is closed', async () => {
    const screen = render(html`
      <div>
        <button id="dtp-anchor">Open</button>
        <forge-date-time-picker anchor="dtp-anchor"></forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    await ready(el);

    el.focus();
    await ready(el);
    el.open = true;
    await ready(el);

    const calendar = el.shadowRoot!.querySelector('forge-calendar') as ICalendarComponent;
    expect(calendar.preventFocus).toBe(true);
  });

  it('should reflect name to an attribute when set as a property', async () => {
    const screen = render(html`<forge-date-time-picker></forge-date-time-picker>`);
    const el = getEl(screen.container);
    el.name = 'appointment';
    await ready(el);

    expect(el.getAttribute('name')).toBe('appointment');
  });

  it('should be valid when disabled even if required and empty', async () => {
    const screen = render(html`<forge-date-time-picker required></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.checkValidity()).toBe(false);

    el.disabled = true;
    await ready(el);

    expect(el.checkValidity()).toBe(true);
  });

  it('should run a side-by-side slot list to the popover top and bottom edges while the calendar stays inset', async () => {
    const screen = render(html`
      <div>
        <button id="dtp-slots-anchor">Open</button>
        <forge-date-time-picker anchor="dtp-slots-anchor" time-mode="slots" orientation="horizontal" open></forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    await ready(el);
    const part = (name: string): DOMRect => el.shadowRoot!.querySelector(`[part~="${name}"]`)!.getBoundingClientRect();

    await vi.waitFor(() => expect(Math.round(part('slot-list').bottom)).toBe(Math.round(part('root').bottom)));
    expect(Math.round(part('slot-list').top)).toBe(Math.round(part('root').top));
    expect(part('calendar-section').top).toBeGreaterThan(part('root').top);
  });

  it('should keep the slot list inset below a header in the popover', async () => {
    const screen = render(html`
      <div>
        <button id="dtp-slots-anchor">Open</button>
        <forge-date-time-picker anchor="dtp-slots-anchor" time-mode="slots" orientation="horizontal" open>
          <span slot="header">Pick a time</span>
        </forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    await ready(el);
    const part = (name: string): DOMRect => el.shadowRoot!.querySelector(`[part~="${name}"]`)!.getBoundingClientRect();

    await vi.waitFor(() => expect(part('slot-list').top).toBeGreaterThan(part('header').bottom));
  });

  it('should prefer an explicit anchorElement over the anchor attribute', async () => {
    const screen = render(html`
      <div>
        <button id="dtp-anchor-a">A</button>
        <button id="dtp-anchor-b">B</button>
        <forge-date-time-picker anchor="dtp-anchor-a"></forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    const explicit = screen.container.querySelector('#dtp-anchor-b') as HTMLElement;
    el.anchorElement = explicit;
    await ready(el);

    expect(getPopover(el).anchorElement).toBe(explicit);
  });

  it('should light dismiss on outside clicks but not anchor clicks when anchored by id', async () => {
    const screen = render(html`
      <div>
        <button id="dtp-anchor">Open</button>
        <forge-date-time-picker anchor="dtp-anchor"></forge-date-time-picker>
        <div id="outside" style="position: fixed; right: 0; bottom: 0; width: 20px; height: 20px;"></div>
      </div>
    `);
    const el = getEl(screen.container);
    el.open = true;
    await ready(el);
    const events: string[] = [];
    el.addEventListener('forge-date-time-picker-close', () => events.push('close'));

    await userEvent.click(screen.container.querySelector('#dtp-anchor')!);
    await ready(el);
    expect(el.open).toBe(true);

    await userEvent.click(screen.container.querySelector('#outside')!);
    await vi.waitFor(() => expect(el.open).toBe(false));
    expect(events).toEqual(['close']);
  });

  it('should emit the shared time before the range is complete when date-mode is range and time-mode is single', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="single" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    el.shadowRoot!.querySelector('forge-time-picker')!.dispatchEvent(new CustomEvent('forge-time-picker-change', { detail: '10:30', bubbles: true }));
    await ready(el);
    const fromDate = new Date(2026, 5, 9);
    dispatchCalendarSelect(el, { date: fromDate, range: { from: fromDate }, rangeSelectionState: 'from' } as Partial<ICalendarDateSelectEventData>);
    await ready(el);

    const last = events.at(-1)!;
    expect(last.complete).toBe(false);
    expect(last.time).toBe('10:30');
    expect(last.from).toBeNull();
    expect(last.to).toBeNull();
  });

  it('should move focus to the selected calendar date when focus is called', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" .value=${new Date(2026, 5, 12, 9, 0)}></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    el.focus();

    const calendar = el.shadowRoot!.querySelector('forge-calendar') as ICalendarComponent;
    expect(el.shadowRoot!.activeElement).toBe(calendar);
    const focusedDay = calendar.shadowRoot!.activeElement as HTMLElement;
    expect(focusedDay).not.toBeNull();
    expect(focusedDay.textContent?.trim()).toBe('12');
  });

  it('should move focus into the calendar when focus is called right after opening the popover', async () => {
    const screen = render(html`
      <div>
        <button id="dtp-anchor">Open</button>
        <forge-date-time-picker anchor="dtp-anchor"></forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    await ready(el);

    el.open = true;
    el.focus();

    const calendar = el.shadowRoot!.querySelector('forge-calendar') as ICalendarComponent;
    await vi.waitFor(() => expect(calendar.shadowRoot!.activeElement).not.toBeNull());
    expect(el.shadowRoot!.activeElement).toBe(calendar);
  });

  it('should not move the calendar back to the start month when only the end date changes', async () => {
    const screen = render(html`<forge-date-time-picker date-mode="range" time-mode="range" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = { from: new Date(2026, 0, 5, 9, 0), to: new Date(2026, 2, 10, 17, 0) } as IDateTimePickerRange;
    await ready(el);
    const calendar = el.shadowRoot!.querySelector('forge-calendar') as ICalendarComponent;
    expect(calendar.month).toBe(0);

    calendar.goToDate(new Date(2026, 2, 10));
    el.value = { from: new Date(2026, 0, 5, 9, 0), to: new Date(2026, 2, 12, 17, 0) } as IDateTimePickerRange;
    await ready(el);
    expect(calendar.month).toBe(2);

    el.value = { from: new Date(2026, 1, 2, 9, 0), to: new Date(2026, 2, 12, 17, 0) } as IDateTimePickerRange;
    await ready(el);
    expect(calendar.month).toBe(1);
  });

  it('should expose slots as options of the listbox without a presentational wrapper', async () => {
    const screen = render(html`<forge-date-time-picker time-mode="slots" min-time="09:00" max-time="10:00" step="30"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    expect(el.shadowRoot!.querySelector('[role="presentation"]')).toBeNull();
    await expect.element(page.getByRole('listbox', { name: 'Available times' }).getByRole('option')).toHaveLength(3);
    await expect(el).toBeAccessible();
  });

  it('should select a slot through the delegated list click handler', async () => {
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        value-mode="date"
        min-time="09:00"
        max-time="10:00"
        step="30"
        .value=${new Date(2026, 5, 12)}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);

    await userEvent.click(getSlotButton(el, '10:00 AM'));
    await ready(el);

    expect(events.at(-1)?.source).toBe('slot');
    expect((el.value as Date).getHours()).toBe(10);
  });
});

describe('DateTimePicker / preset styling hooks', () => {
  const PRESETS_GAP_HOOK = '--forge-date-time-picker-presets-gap';
  const SLOT_SHAPE_HOOK = '--forge-date-time-picker-slot-shape';

  async function renderRangePicker(style: string): Promise<IDateTimePickerComponent> {
    const screen = render(html`<forge-date-time-picker value-mode="date" date-mode="range" time-mode="single" style=${style}></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    return el;
  }

  function getPresetShape(el: IDateTimePickerComponent): string {
    return getComputedStyle(getPresetButton(el, 'Today')).getPropertyValue('--forge-button-shape').trim();
  }

  it('should space the presets by the presets-gap token', async () => {
    const el = await renderRangePicker(`${PRESETS_GAP_HOOK}: 11px`);
    const presets = el.shadowRoot!.querySelector<HTMLElement>('[part="presets"]')!;
    expect(getComputedStyle(presets).rowGap).toBe('11px');
  });

  it('should size the presets column by the presets-min-width token', async () => {
    const el = await renderRangePicker('--forge-date-time-picker-presets-min-width: 180px');
    const presets = el.shadowRoot!.querySelector<HTMLElement>('[part="presets"]')!;
    expect(getComputedStyle(presets).minWidth).toBe('180px');
  });

  it('should space the presets by 2px when the presets-gap token is not set', async () => {
    const el = await renderRangePicker('');
    const presets = el.shadowRoot!.querySelector<HTMLElement>('[part="presets"]')!;
    expect(getComputedStyle(presets).rowGap).toBe('2px');
  });

  it('should round the presets by the slot-shape token', async () => {
    const el = await renderRangePicker(`${SLOT_SHAPE_HOOK}: 5px`);
    expect(getPresetShape(el)).toBe('5px');
  });

  it('should round the presets by the global full shape when the slot-shape token is not set', async () => {
    const el = await renderRangePicker('--forge-shape-full: 7px');
    expect(getPresetShape(el)).toContain('7px');
  });

  it('should color the presets in the phone bottom sheet by the preset-background token', async () => {
    await page.viewport(390, 800);
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker
          value-mode="date"
          date-mode="range"
          time-mode="single"
          style="--forge-date-time-picker-preset-background: rgb(1, 2, 3)"></forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    await el.updateComplete;
    el.anchorElement = screen.container.querySelector('button')!;
    el.open = true;
    await ready(el);
    expect(getComputedStyle(getPresetButton(el, 'Today')).getPropertyValue('--forge-button-background').trim()).toBe('rgb(1, 2, 3)');
  });

  it('should round the presets in the phone bottom sheet by the slot-shape token', async () => {
    await page.viewport(390, 800);
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker value-mode="date" date-mode="range" time-mode="single" style="${SLOT_SHAPE_HOOK}: 5px"></forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    await el.updateComplete;
    el.anchorElement = screen.container.querySelector('button')!;
    el.open = true;
    await ready(el);
    expect(getPresetShape(el)).toBe('5px');
  });
});

describe('DateTimePicker / Escape from the time slot list', () => {
  function firstSlotOption(el: IDateTimePickerComponent): HTMLElement {
    return el.shadowRoot!.querySelector<HTMLElement>('[role="option"]')!;
  }

  it('should leave focus on the option when the picker is inline', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" time-mode="slots"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const option = firstSlotOption(el);

    option.focus();
    await userEvent.keyboard('{Escape}');
    await ready(el);

    expect(el.shadowRoot!.activeElement).toBe(option);
  });

  it('should close an anchored picker with a single Escape and return focus to the anchor', async () => {
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker value-mode="date" time-mode="slots"></forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    const anchor = screen.container.querySelector('button')!;
    await el.updateComplete;
    el.anchorElement = anchor;
    anchor.focus();
    el.open = true;
    await ready(el);

    firstSlotOption(el).focus();
    await userEvent.keyboard('{Escape}');

    await vi.waitFor(() => expect(el.open).toBe(false));
    await vi.waitFor(() => expect(document.activeElement).toBe(anchor));
  });
});

describe('DateTimePicker / accessibility in more states', () => {
  const DESKTOP_VIEWPORT = { width: 800, height: 600 };
  const PHONE_VIEWPORT = { width: 390, height: 800 };

  // Label, scrim and state-layer transitions pass through colors that fail contrast until they settle, so an
  // axe run waits for the animations and then retries; a real violation still fails when the timeout runs out.
  async function expectAccessible(el: IDateTimePickerComponent): Promise<void> {
    await animationsFinished();
    await vi.waitFor(async () => expect(el).toBeAccessible(), { timeout: 3000 });
  }

  async function animationsFinished(): Promise<void> {
    const MAX_PASSES = 10;
    for (let pass = 0; pass < MAX_PASSES; pass++) {
      await new Promise(resolve => requestAnimationFrame(resolve));
      const animations = document.getAnimations();
      if (!animations.length) {
        return;
      }
      await Promise.allSettled(animations.map(animation => animation.finished));
    }
  }

  async function renderAnchored(attrs: string): Promise<{ el: IDateTimePickerComponent; anchor: HTMLButtonElement }> {
    const screen = render(html`
      <div>
        <button id="anchor">Open</button>
        <forge-date-time-picker value-mode="date"></forge-date-time-picker>
      </div>
    `);
    const el = getEl(screen.container);
    const anchor = screen.container.querySelector('button')!;
    for (const pair of attrs.split(' ').filter(Boolean)) {
      const [name, value = ''] = pair.split('=');
      el.setAttribute(name, value);
    }
    await el.updateComplete;
    el.anchorElement = anchor;
    el.open = true;
    await ready(el);
    return { el, anchor };
  }

  it('should be accessible when anchored and open with time slots', async () => {
    await page.viewport(DESKTOP_VIEWPORT.width, DESKTOP_VIEWPORT.height);
    const { el } = await renderAnchored('time-mode=slots');
    await expectAccessible(el);
  });

  it('should be accessible when anchored and open as a phone bottom sheet', async () => {
    await page.viewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height);
    const { el } = await renderAnchored('time-mode=slots');
    await expectAccessible(el);
  });

  it('should keep focus inside the picker when the viewport becomes a phone while it is open', async () => {
    await page.viewport(DESKTOP_VIEWPORT.width, DESKTOP_VIEWPORT.height);
    const { el } = await renderAnchored('time-mode=slots');
    el.focus();
    await vi.waitFor(() => expect(el.matches(':focus-within')).toBe(true));

    await page.viewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height);

    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('forge-bottom-sheet')).not.toBeNull());
    await vi.waitFor(() => expect(el.matches(':focus-within')).toBe(true));
  });

  it('should keep focus inside the picker when the viewport becomes a desktop while it is open', async () => {
    await page.viewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height);
    const { el } = await renderAnchored('time-mode=slots');
    el.focus();
    await vi.waitFor(() => expect(el.matches(':focus-within')).toBe(true));

    await page.viewport(DESKTOP_VIEWPORT.width, DESKTOP_VIEWPORT.height);

    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('forge-popover')).not.toBeNull());
    await vi.waitFor(() => expect(el.matches(':focus-within')).toBe(true));
  });

  it('should be accessible with time slots when the selected time is unavailable', async () => {
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        min-time="09:00"
        max-time="10:00"
        step="30"
        .value=${new Date(2025, 5, 12, 9, 30) as any}
        .disableSlotCallback=${(_date: Date, slot: ITimeSlot) => slot.value === '09:30'}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);

    await expectAccessible(el);
  });

  it('should give the phone bottom sheet a close button that closes it', async () => {
    await page.viewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height);
    const { el } = await renderAnchored('time-mode=slots');
    await animationsFinished();

    await userEvent.click(page.getByRole('button', { name: 'Close' }));

    await vi.waitFor(() => expect(el.open).toBe(false));
  });

  it('should not add a close button to the desktop popover', async () => {
    await page.viewport(DESKTOP_VIEWPORT.width, DESKTOP_VIEWPORT.height);
    await renderAnchored('time-mode=slots');
    await animationsFinished();

    expect(page.getByRole('button', { name: 'Close' }).elements()).toHaveLength(0);
  });

  it('should expose a single named dialog when anchored on a phone', async () => {
    await page.viewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height);
    await renderAnchored('time-mode=slots');
    await animationsFinished();
    expect(page.getByRole('dialog', { name: 'Date and time picker' }).elements()).toHaveLength(1);
  });

  it('should expose a single named dialog when anchored on a desktop', async () => {
    await page.viewport(DESKTOP_VIEWPORT.width, DESKTOP_VIEWPORT.height);
    await renderAnchored('time-mode=slots');
    await animationsFinished();
    expect(page.getByRole('dialog', { name: 'Date and time picker' }).elements()).toHaveLength(1);
  });

  it.each([
    ['phone', PHONE_VIEWPORT],
    ['desktop', DESKTOP_VIEWPORT]
  ])('should name the dialog after the label the app gave the picker on a %s', async (_name, viewport) => {
    await page.viewport(viewport.width, viewport.height);
    const { el } = await renderAnchored('time-mode=slots aria-label=Check-in');
    await animationsFinished();
    expect(page.getByRole('dialog', { name: 'Check-in' }).elements()).toHaveLength(1);

    el.setAttribute('aria-label', 'Check-out');
    await el.updateComplete;
    await animationsFinished();
    expect(page.getByRole('dialog', { name: 'Check-out' }).elements()).toHaveLength(1);
  });

  it('should be accessible with a date range, time inputs and presets', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" date-mode="range" time-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.shadowRoot!.querySelectorAll('[part="preset"]').length).toBeGreaterThan(0);
    await expectAccessible(el);
  });

  it('should be accessible when the range ends before it starts', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" date-mode="range" time-mode="range" required></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    el.value = { from: new Date(2025, 5, 15, 12, 0), to: new Date(2025, 5, 12, 9, 0) };
    await ready(el);
    el.reportValidity();
    await ready(el);
    await expectAccessible(el);
  });

  it('should give the start and end time inputs different accessible names in range time mode', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" date-mode="single" time-mode="range"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    await expect.element(page.getByRole('combobox', { name: 'Start time' })).toBeVisible();
    await expect.element(page.getByRole('combobox', { name: 'End time' })).toBeVisible();
  });
});

describe('DateTimePicker / host role', () => {
  it('should give the picker the group role when the consumer sets none', async () => {
    const screen = render(html`<forge-date-time-picker></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.getAttribute('role')).toBe('group');
  });

  it('should keep a role the consumer sets on the picker', async () => {
    const screen = render(html`<forge-date-time-picker role="region" aria-label="Appointment"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    expect(el.getAttribute('role')).toBe('region');
  });
});

describe('DateTimePicker / selected time that becomes unavailable', () => {
  const BORDER_COLOR = '--forge-button-outlined-border-color';

  it('should keep the selected time looking selected when it is unavailable', async () => {
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        min-time="09:00"
        max-time="10:00"
        step="30"
        .value=${new Date(2025, 5, 12, 9, 30) as any}
        .disableSlotCallback=${(_date: Date, slot: ITimeSlot) => slot.value === '09:00' || slot.value === '09:30'}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    const selectedUnavailable = getSlotButton(el, '09:30 AM');
    const unselectedUnavailable = getSlotButton(el, '09:00 AM');

    expect(selectedUnavailable.getAttribute('aria-selected')).toBe('true');
    expect(selectedUnavailable.getAttribute('aria-disabled')).toBe('true');
    expect(unselectedUnavailable.getAttribute('aria-disabled')).toBe('true');
    expect(getComputedStyle(selectedUnavailable).getPropertyValue(BORDER_COLOR)).not.toBe(
      getComputedStyle(unselectedUnavailable).getPropertyValue(BORDER_COLOR)
    );
  });

  it('should keep the selected time readable on its selected background when it is unavailable', async () => {
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        min-time="09:00"
        max-time="10:00"
        step="30"
        style="--forge-date-time-picker-slot-selected-color: rgb(1, 2, 3); --forge-date-time-picker-slot-disabled-color: rgb(9, 9, 9)"
        .value=${new Date(2025, 5, 12, 9, 30) as any}
        .disableSlotCallback=${(_date: Date, slot: ITimeSlot) => slot.value === '09:00' || slot.value === '09:30'}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);

    const textColor = (label: string): string => getComputedStyle(getSlotButton(el, label)).getPropertyValue('--forge-button-outlined-color').trim();

    expect(textColor('09:30 AM')).toBe('rgb(1, 2, 3)');
    expect(textColor('09:00 AM')).toBe('rgb(9, 9, 9)');
  });
});

describe('DateTimePicker / calendar updates', () => {
  it('should not revisit the calendar days when an unrelated property changes', async () => {
    const disableDay = vi.fn(() => false);
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        .min=${new Date(2025, 5, 1) as any}
        .max=${new Date(2025, 5, 30) as any}
        .value=${new Date(2025, 5, 12, 9, 0) as any}
        .disableDayCallback=${disableDay}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    expect(disableDay).toHaveBeenCalled();
    disableDay.mockClear();

    el.required = true;
    await ready(el);

    expect(disableDay).not.toHaveBeenCalled();
  });

  it('should revisit the calendar days when a date is added to the disabled dates in place', async () => {
    const disableDay = vi.fn(() => false);
    const disabledDates = [new Date(2025, 5, 3)];
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        .value=${new Date(2025, 5, 12, 9, 0) as any}
        .disabledDates=${disabledDates}
        .disableDayCallback=${disableDay}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    disableDay.mockClear();

    disabledDates.push(new Date(2025, 5, 4));
    el.requestUpdate();
    await ready(el);

    expect(disableDay).toHaveBeenCalled();
  });

  it('should revisit the calendar days when the minimum changes', async () => {
    const disableDay = vi.fn(() => false);
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        .min=${new Date(2025, 5, 1) as any}
        .value=${new Date(2025, 5, 12, 9, 0) as any}
        .disableDayCallback=${disableDay}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    disableDay.mockClear();

    el.min = new Date(2025, 5, 5) as any;
    await ready(el);

    expect(disableDay).toHaveBeenCalled();
  });
});

describe('DateTimePicker / unavailable times after the value changes', () => {
  const twelfthOnly = (date: Date, slot: ITimeSlot): boolean => date.getDate() === 12 && slot.value === '09:30';

  async function renderSlots(value: Date): Promise<IDateTimePickerComponent> {
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        min-time="09:00"
        max-time="10:00"
        step="30"
        .value=${value as any}
        .disableSlotCallback=${twelfthOnly}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    return el;
  }

  it('should enable a time that was unavailable when the value moves to a day it is available', async () => {
    const el = await renderSlots(new Date(2025, 5, 12, 9, 0));
    expect(getSlotButton(el, '09:30 AM').getAttribute('aria-disabled')).toBe('true');

    el.value = new Date(2025, 5, 13, 9, 0) as any;
    await ready(el);

    expect(getSlotButton(el, '09:30 AM').getAttribute('aria-disabled')).toBe('false');
  });

  it('should disable a time that was available when the value moves to a day it is unavailable', async () => {
    const el = await renderSlots(new Date(2025, 5, 13, 9, 0));
    expect(getSlotButton(el, '09:30 AM').getAttribute('aria-disabled')).toBe('false');

    el.value = new Date(2025, 5, 12, 9, 0) as any;
    await ready(el);

    expect(getSlotButton(el, '09:30 AM').getAttribute('aria-disabled')).toBe('true');
  });

  it('should not select a time that became unavailable after the value moved when it is clicked', async () => {
    const el = await renderSlots(new Date(2025, 5, 13, 9, 0));
    el.value = new Date(2025, 5, 12, 9, 0) as any;
    await ready(el);
    const events = captureChanges(el);

    getSlotButton(el, '09:30 AM').click();
    await ready(el);

    expect(events).toHaveLength(0);
  });
});

describe('DateTimePicker / configuration reaches what renders', () => {
  const CLOSE_WINDOW_MS = 400;
  const SLOT_WINDOW = 'time-mode="slots" min-time="09:00" max-time="10:00" step="30"';

  function slotLabels(el: IDateTimePickerComponent): string[] {
    return Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>('[role="option"]')).map(option => option.textContent!.trim());
  }

  it('should label the time slots in 12-hour time by default', async () => {
    const screen = render(
      html`<forge-date-time-picker value-mode="date" time-mode="slots" min-time="09:00" max-time="10:00" step="30"></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);

    expect(slotLabels(el)).toEqual(['09:00 AM', '09:30 AM', '10:00 AM']);
  });

  it('should label the time slots in 24-hour time when use-24-hour-time is set', async () => {
    const screen = render(
      html`<forge-date-time-picker value-mode="date" time-mode="slots" min-time="13:00" max-time="14:00" step="30" use-24-hour-time></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);

    expect(slotLabels(el)).toEqual(['13:00', '13:30', '14:00']);
  });

  it('should label the time slots in the picker locale', async () => {
    const screen = render(
      html`<forge-date-time-picker value-mode="date" time-mode="slots" min-time="13:00" max-time="14:00" step="30" locale="ja-JP"></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);

    expect(slotLabels(el).join(' ')).not.toMatch(/\bPM\b/);
    expect(slotLabels(el)).toHaveLength(3);
  });

  it('should name the single time input by single-label', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" time-mode="single" single-label="Meeting time"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    await expect.element(page.getByRole('combobox', { name: 'Meeting time' })).toBeVisible();
  });

  it('should name the range time inputs by from-label and to-label', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" time-mode="range" from-label="Arrive" to-label="Depart"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    await expect.element(page.getByRole('combobox', { name: 'Arrive' })).toBeVisible();
    await expect.element(page.getByRole('combobox', { name: 'Depart' })).toBeVisible();
  });

  async function renderAnchoredWith(attributes: string): Promise<{ el: IDateTimePickerComponent; outside: HTMLButtonElement }> {
    await page.viewport(800, 600);
    const host = document.createElement('div');
    host.innerHTML = `<button id="anchor">Open</button><button id="outside">Outside</button><forge-date-time-picker value-mode="date" ${SLOT_WINDOW} ${attributes}></forge-date-time-picker>`;
    document.body.append(host);
    const el = host.querySelector('forge-date-time-picker') as IDateTimePickerComponent;
    await el.updateComplete;
    el.anchorElement = host.querySelector('#anchor') as HTMLElement;
    el.open = true;
    await ready(el);
    return { el, outside: host.querySelector('#outside') as HTMLButtonElement };
  }

  it('should place the popover where placement says', async () => {
    const { el } = await renderAnchoredWith('placement="top-end"');

    expect((el.shadowRoot!.querySelector('forge-popover') as HTMLElement & { placement: string }).placement).toBe('top-end');
  });

  it('should close when a click lands outside', async () => {
    const { el, outside } = await renderAnchoredWith('');

    await userEvent.click(outside);

    await vi.waitFor(() => expect(el.open).toBe(false));
  });

  it('should stay open when a click lands outside and the picker is persistent', async () => {
    const { el, outside } = await renderAnchoredWith('persistent');

    await userEvent.click(outside);
    // A picker that is not persistent closes within this time, as the previous test shows.
    await new Promise(resolve => setTimeout(resolve, CLOSE_WINDOW_MS));

    expect(el.open).toBe(true);
  });
});

describe('formatDuration / formatter reuse', () => {
  type DurationFormatClass = new (locale?: string, options?: object) => unknown;

  it('should construct one duration formatter per locale however often it formats', () => {
    const intl = Intl as unknown as { DurationFormat?: DurationFormatClass };
    const Native = intl.DurationFormat;
    if (!Native) {
      return;
    }
    let constructed = 0;
    intl.DurationFormat = class extends (Native as new (...args: unknown[]) => object) {
      constructor(...args: unknown[]) {
        constructed++;
        super(...args);
      }
    } as unknown as DurationFormatClass;
    try {
      const from = new Date(2025, 5, 12, 9, 0);
      const to = new Date(2025, 5, 12, 11, 30);

      const first = formatDuration(from, to, 'sv-SE');
      formatDuration(from, to, 'sv-SE');
      formatDuration(from, to, 'sv-SE');

      expect(first).toBeTruthy();
      expect(constructed).toBe(1);
    } finally {
      intl.DurationFormat = Native;
    }
  });
});

describe('DateTimePicker / locking and calendar configuration', () => {
  const JUNE_10 = new Date(2025, 5, 10, 9, 0);

  async function renderPicker(attributes: string): Promise<IDateTimePickerComponent> {
    const host = document.createElement('div');
    host.innerHTML = `<forge-date-time-picker value-mode="date" ${attributes}></forge-date-time-picker>`;
    document.body.append(host);
    const el = getEl(host);
    el.value = JUNE_10 as any;
    await ready(el);
    return el;
  }

  const gridcell = (label: string): HTMLElement => page.getByRole('gridcell', { name: label }).element() as HTMLElement;

  it('should pick the clicked day when the picker is editable', async () => {
    const el = await renderPicker('time-mode="single"');
    const events = captureChanges(el);

    gridcell('Thursday, June 12, 2025').click();
    await ready(el);

    expect(events.length).toBeGreaterThan(0);
    expect((el.value as Date).getDate()).toBe(12);
  });

  it.each(['readonly', 'disabled'])('should not pick a clicked day when the picker is %s', async state => {
    const el = await renderPicker(`time-mode="single" ${state}`);
    const events = captureChanges(el);

    gridcell('Thursday, June 12, 2025').click();
    await ready(el);

    expect(events).toHaveLength(0);
    expect((el.value as Date).getDate()).toBe(10);
  });

  it('should keep the time when someone types in the time input of a readonly picker', async () => {
    const el = await renderPicker('time-mode="single" readonly');
    const input = el.shadowRoot!.querySelector('forge-time-picker input') as HTMLInputElement;
    const events = captureChanges(el);

    input.focus();
    await userEvent.keyboard('1');
    await ready(el);

    expect(input.readOnly).toBe(true);
    expect(events).toHaveLength(0);
    expect((el.value as Date).getHours()).toBe(9);
  });

  it('should disable the time input of a disabled picker', async () => {
    const el = await renderPicker('time-mode="single" disabled');
    const input = el.shadowRoot!.querySelector('forge-time-picker input') as HTMLInputElement;

    expect(input.disabled).toBe(true);
  });

  it('should not offer the time dropdown in a readonly picker', async () => {
    const el = await renderPicker('time-mode="single" readonly');

    expect(el.shadowRoot!.querySelector('forge-time-picker')!.hasAttribute('allow-dropdown')).toBe(false);
  });

  it('should start the calendar weeks on the day first-day-of-week names', async () => {
    const el = await renderPicker('time-mode="single" first-day-of-week="1"');
    const headers = Array.from(el.shadowRoot!.querySelector('forge-calendar')!.shadowRoot!.querySelectorAll('[role="columnheader"]'));

    expect(headers[0].textContent!.trim()).toMatch(/^Mon/);
    expect(headers[6].textContent!.trim()).toMatch(/^Sun/);
  });

  it('should disable the days of the week the picker lists', async () => {
    const el = await renderPicker('time-mode="single"');
    el.disabledDaysOfWeek = [0, 6];
    await ready(el);

    expect(gridcell('Saturday, June 7, 2025').getAttribute('aria-disabled')).toBe('true');
    expect(gridcell('Sunday, June 8, 2025').getAttribute('aria-disabled')).toBe('true');
    expect(gridcell('Monday, June 9, 2025').getAttribute('aria-disabled')).not.toBe('true');
  });

  it('should start the This week preset on the first day of the week', async () => {
    const host = document.createElement('div');
    host.innerHTML = '<forge-date-time-picker value-mode="date" date-mode="range" time-mode="single" first-day-of-week="1"></forge-date-time-picker>';
    document.body.append(host);
    const el = getEl(host);
    await ready(el);

    await userEvent.click(getPresetButton(el, 'This week'));
    await ready(el);

    expect(((el.value as IDateTimePickerRange).from as Date).getDay()).toBe(1);
  });
});

describe('DateTimePicker / time input settings', () => {
  const JUNE_10 = new Date(2025, 5, 10, 9, 0, 30);

  async function renderPicker(attributes: string, configure?: (el: IDateTimePickerComponent) => void): Promise<IDateTimePickerComponent> {
    const host = document.createElement('div');
    host.innerHTML = `<forge-date-time-picker value-mode="date" time-mode="single" ${attributes}></forge-date-time-picker>`;
    document.body.append(host);
    const el = getEl(host);
    el.value = JUNE_10 as any;
    configure?.(el);
    await ready(el);
    return el;
  }

  const timePicker = (el: IDateTimePickerComponent): HTMLElement => el.shadowRoot!.querySelector('forge-time-picker') as HTMLElement;
  const timeInput = (el: IDateTimePickerComponent): HTMLInputElement => el.shadowRoot!.querySelector('forge-time-picker input') as HTMLInputElement;

  it('should pass step to the time input', async () => {
    const el = await renderPicker('step="5"');

    expect(timePicker(el).getAttribute('step')).toBe('5');
  });

  it('should show seconds in the time input when allow-seconds is set', async () => {
    const withSeconds = await renderPicker('allow-seconds');
    const without = await renderPicker('');

    expect(timeInput(withSeconds).value).toMatch(/09:00:30/);
    expect(timeInput(without).value).not.toMatch(/:30/);
  });

  it('should limit the time input to the maximum on the last allowed day only', async () => {
    const el = await renderPicker('', picker => {
      picker.max = new Date(2025, 5, 10, 17, 0) as any;
    });
    expect(timePicker(el).getAttribute('max')).toBe('17:00');

    el.value = new Date(2025, 5, 9, 9, 0) as any;
    await ready(el);

    expect(timePicker(el).hasAttribute('max')).toBe(false);
  });

  it('should show an AM or PM badge in 12-hour time and none in 24-hour time', async () => {
    const twelve = await renderPicker('');
    const twentyFour = await renderPicker('use-24-hour-time');

    expect(twelve.shadowRoot!.querySelector('.meridiem-badge')!.textContent!.trim()).toBe('AM');
    expect(twentyFour.shadowRoot!.querySelector('.meridiem-badge')).toBeNull();
  });

  it('should name a time input that has no label Time', async () => {
    const el = await renderPicker('single-label=""');

    expect(timeInput(el).getAttribute('aria-label')).toBe('Time');
  });
});

describe('DateTimePicker / slot list typeahead', () => {
  async function renderSlots(): Promise<IDateTimePickerComponent> {
    const screen = render(
      html`<forge-date-time-picker time-mode="slots" value-mode="date" use-24-hour-time min-time="08:00" max-time="12:00" step="30"></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    return el;
  }

  const focusedSlot = (el: IDateTimePickerComponent): string | undefined => (el.shadowRoot!.activeElement as HTMLElement | null)?.textContent?.trim();

  it('should move focus to the slot that matches the digits typed', async () => {
    const el = await renderSlots();
    getSlotButton(el, '08:00').focus();

    await userEvent.keyboard('1');
    await userEvent.keyboard('1');
    await userEvent.keyboard('3');

    expect(focusedSlot(el)).toBe('11:30');
  });

  it('should start a new search after a pause in typing', async () => {
    const el = await renderSlots();
    getSlotButton(el, '08:00').focus();
    await userEvent.keyboard('1');
    await userEvent.keyboard('1');
    expect(focusedSlot(el)).toBe('11:00');

    await new Promise(resolve => setTimeout(resolve, 1100));
    await userEvent.keyboard('0');
    await userEvent.keyboard('9');

    expect(focusedSlot(el)).toBe('09:00');
  });

  it('should keep focus where it is when no slot matches the digits typed', async () => {
    const el = await renderSlots();
    getSlotButton(el, '09:30').focus();

    await userEvent.keyboard('7');

    expect(focusedSlot(el)).toBe('09:30');
  });

  it('should ignore letters typed in the slot list', async () => {
    const el = await renderSlots();
    getSlotButton(el, '09:30').focus();

    await userEvent.keyboard('a');

    expect(focusedSlot(el)).toBe('09:30');
  });

  it('should move through the slots with the arrow, Home and End keys', async () => {
    const el = await renderSlots();
    getSlotButton(el, '09:00').focus();

    await userEvent.keyboard('{ArrowDown}');
    expect(focusedSlot(el)).toBe('09:30');
    await userEvent.keyboard('{End}');
    expect(focusedSlot(el)).toBe('12:00');
    await userEvent.keyboard('{Home}');
    expect(focusedSlot(el)).toBe('08:00');
  });
});

describe('DateTimePicker / form restore and disable', () => {
  it('should restore a single value from a string state', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    el.formStateRestoreCallback('2025-06-12T10:30');
    await ready(el);

    expect(el.value).toEqual(new Date(2025, 5, 12, 10, 30));
  });

  it('should restore a range from form data keyed by the name', async () => {
    const screen = render(html`<forge-date-time-picker name="stay" date-mode="range" time-mode="range" value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const state = new FormData();
    state.set('stay.from', '2025-06-12T09:00');
    state.set('stay.to', '2025-06-15T17:00');

    el.formStateRestoreCallback(state);
    await ready(el);

    expect(el.value).toEqual({ from: new Date(2025, 5, 12, 9, 0), to: new Date(2025, 5, 15, 17, 0) });
  });

  it('should leave the value alone when there is no state to restore', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date" .value=${new Date(2025, 5, 12, 10, 30)}></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    el.formStateRestoreCallback(null);

    expect(el.value).toEqual(new Date(2025, 5, 12, 10, 30));
  });

  it('should become disabled when a surrounding fieldset is disabled', async () => {
    const screen = render(
      html`<form>
        <fieldset><forge-date-time-picker></forge-date-time-picker></fieldset>
      </form>`
    );
    const el = getEl(screen.container);
    const fieldset = screen.container.querySelector('fieldset') as HTMLFieldSetElement;
    await ready(el);

    fieldset.disabled = true;
    await ready(el);
    expect(el.disabled).toBe(true);

    fieldset.disabled = false;
    await ready(el);
    expect(el.disabled).toBe(false);
  });
});

describe('DateTimePicker / validity', () => {
  async function renderWith(attributes: string, value: unknown): Promise<IDateTimePickerComponent> {
    const screen = render(html`<forge-date-time-picker value-mode="date" min-time="00:00" max-time="23:00"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    for (const pair of attributes.split(' ').filter(Boolean)) {
      const [name, val = ''] = pair.split('=');
      el.setAttribute(name, val);
    }
    el.value = value as never;
    await ready(el);
    return el;
  }

  it('should flag rangeOverflow when a single value is after max', async () => {
    const el = await renderWith('max=2025-06-12T17:00', new Date(2025, 5, 12, 18, 0));

    expect(el.validity.rangeOverflow).toBe(true);
    expect(el.validity.rangeUnderflow).toBe(false);
  });

  it('should flag rangeUnderflow when a single value is before min', async () => {
    const el = await renderWith('min=2025-06-12T09:00', new Date(2025, 5, 12, 8, 0));

    expect(el.validity.rangeUnderflow).toBe(true);
    expect(el.validity.rangeOverflow).toBe(false);
  });

  it('should be valid on the last day of a date-only max', async () => {
    const el = await renderWith('max=2025-06-12', new Date(2025, 5, 12, 14, 0));

    expect(el.validity.rangeOverflow).toBe(false);
  });

  it.each([
    ['from', { from: new Date(2025, 5, 14, 9, 0), to: new Date(2025, 5, 14, 10, 0) }],
    ['to', { from: new Date(2025, 5, 12, 9, 0), to: new Date(2025, 5, 14, 10, 0) }]
  ])('should flag rangeOverflow when the range %s is after max', async (_end, value) => {
    const el = await renderWith('max=2025-06-13T00:00 date-mode=range time-mode=range', value);

    expect(el.validity.rangeOverflow).toBe(true);
  });

  it('should flag rangeUnderflow when the range end is before min', async () => {
    const el = await renderWith('min=2025-06-13T00:00 date-mode=range time-mode=range', {
      from: new Date(2025, 5, 14, 9, 0),
      to: new Date(2025, 5, 12, 10, 0)
    });

    expect(el.validity.rangeUnderflow).toBe(true);
  });

  it('should flag a custom error when the selected slot becomes unavailable', async () => {
    let blocked = '';
    const screen = render(
      html`<forge-date-time-picker
        time-mode="slots"
        value-mode="date"
        min-time="09:00"
        max-time="10:00"
        step="30"
        .disableSlotCallback=${(_date: Date, slot: ITimeSlot) => slot.value === blocked}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    el.value = new Date(2025, 5, 12, 9, 30);
    await ready(el);
    expect(el.validity.customError).toBe(false);

    blocked = '09:30';
    el.value = new Date(2025, 5, 12, 9, 30);
    el.disableSlotCallback = (_date: Date, slot: ITimeSlot) => slot.value === blocked;
    await ready(el);

    expect(el.validity.customError).toBe(true);
    expect(el.validationMessage).toBe('Selected time is unavailable.');
  });
});

describe('DateTimePicker / announcements', () => {
  async function renderSingle(attributes: string): Promise<IDateTimePickerComponent> {
    const screen = render(
      html`<forge-date-time-picker time-mode="slots" value-mode="date" min-time="09:00" max-time="10:00" step="30"></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    for (const pair of attributes.split(' ').filter(Boolean)) {
      const [name, val = ''] = pair.split('=');
      el.setAttribute(name, val);
    }
    el.value = new Date(2026, 5, 12) as never;
    await ready(el);
    return el;
  }

  it('should announce that the date and time were cleared after a value was announced', async () => {
    const announceSpy = vi.spyOn(LiveAnnouncer.instance, 'announce');
    const screen = render(
      html`<forge-date-time-picker time-mode="single" clear-button value-mode="date" .value=${new Date(2026, 5, 12, 9, 30)}></forge-date-time-picker>`
    );
    const el = getEl(screen.container);
    await ready(el);
    getEl(screen.container).value = new Date(2026, 5, 13, 9, 30);
    await ready(el);
    el.shadowRoot!.querySelector<HTMLElement>('forge-time-picker')!.dispatchEvent(
      new CustomEvent('forge-time-picker-change', { detail: '10:00', bubbles: true, composed: true })
    );
    await ready(el);
    announceSpy.mockClear();

    el.shadowRoot!.querySelector<HTMLElement>('[part="clear-button"]')!.click();
    await ready(el);

    expect(announceSpy).toHaveBeenCalledWith('Date and time cleared.', 'polite');
    announceSpy.mockRestore();
  });

  it('should announce the time in 24-hour form when use-24-hour-time is set', async () => {
    const announceSpy = vi.spyOn(LiveAnnouncer.instance, 'announce');
    const el = await renderSingle('use-24-hour-time');
    announceSpy.mockClear();

    getSlotButton(el, '09:30').click();
    await ready(el);

    expect(announceSpy).toHaveBeenCalledWith(expect.stringMatching(/09:30(?!\s?[AP]M)/), 'polite');
    announceSpy.mockRestore();
  });

  it('should announce in the picker locale', async () => {
    const announceSpy = vi.spyOn(LiveAnnouncer.instance, 'announce');
    const el = await renderSingle('locale=de-DE use-24-hour-time');
    announceSpy.mockClear();

    getSlotButton(el, '09:30').click();
    await ready(el);

    expect(announceSpy).toHaveBeenCalledWith(expect.stringContaining('Juni'), 'polite');
    announceSpy.mockRestore();
  });

  it.each([
    [false, /9:30:00\sAM/, false],
    [true, /9:30:00\sAM/, true]
  ])('should include seconds in the announcement only when asked (%s)', (_label, pattern, expected) => {
    const text = buildAnnouncement(new Date(2026, 5, 12, 9, 30, 0), 'en-US', false, expected);

    expect(pattern.test(text)).toBe(expected);
  });

  it('should announce a cleared value as cleared', () => {
    expect(buildAnnouncement(null, 'en-US', false, false)).toBe('Date and time cleared.');
  });
});

describe('DateTimePicker / seconds and Temporal input', () => {
  it('should keep seconds when merging a date with a time string', () => {
    const merged = mergeDateAndTime(new Date(2025, 5, 12), '09:30:45');

    expect(merged).toEqual(new Date(2025, 5, 12, 9, 30, 45));
  });

  it('should keep seconds when coercing an ISO string', () => {
    expect(coerceValue('2025-06-12T09:30:45', 'single', true)).toEqual(new Date(2025, 5, 12, 9, 30, 45));
  });

  it('should drop seconds when coercing an ISO string and seconds are not allowed', () => {
    expect(coerceValue('2025-06-12T09:30:45', 'single', false)).toEqual(new Date(2025, 5, 12, 9, 30, 0));
  });

  it('should read the year, month and day of a Temporal.PlainDateTime', () => {
    const value = coerceValue(Temporal.PlainDateTime.from('2025-03-04T05:06:07'), 'single', true);

    expect(value).toEqual(new Date(2025, 2, 4, 5, 6, 7));
  });

  it('should submit seconds in the form value when allow-seconds is set', async () => {
    const screen = render(
      html`<form>
        <forge-date-time-picker name="when" value-mode="date" allow-seconds .value=${new Date(2025, 5, 12, 9, 30, 45)}></forge-date-time-picker>
      </form>`
    );
    const form = screen.container.querySelector('form') as HTMLFormElement;
    await ready(getEl(screen.container));

    expect(new FormData(form).get('when')).toBe('2025-06-12T09:30:45');
  });

  it('should submit the range start with seconds when allow-seconds is set', async () => {
    const screen = render(
      html`<form>
        <forge-date-time-picker
          name="stay"
          value-mode="date"
          date-mode="range"
          time-mode="range"
          allow-seconds
          .value=${{ from: new Date(2025, 5, 12, 9, 30, 15), to: new Date(2025, 5, 13, 17, 0, 5) }}></forge-date-time-picker>
      </form>`
    );
    const form = screen.container.querySelector('form') as HTMLFormElement;
    await ready(getEl(screen.container));

    const data = new FormData(form);
    expect(data.get('stay.from')).toBe('2025-06-12T09:30:15');
    expect(data.get('stay.to')).toBe('2025-06-13T17:00:05');
  });
});

describe('DateTimePicker / read-only and clearing', () => {
  it('should disable the Today and Clear buttons when read-only', async () => {
    const screen = render(html`<forge-date-time-picker today-button clear-button readonly></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);

    expect(el.shadowRoot!.querySelector('[part="today-button"]')!.hasAttribute('disabled')).toBe(true);
    expect(el.shadowRoot!.querySelector('[part="clear-button"]')!.hasAttribute('disabled')).toBe(true);
  });

  it('should clear a date that was picked without a time', async () => {
    const screen = render(html`<forge-date-time-picker clear-button value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);
    el.shadowRoot!.querySelector('forge-calendar')!.dispatchEvent(
      new CustomEvent('forge-calendar-date-select', { detail: { date: new Date(2026, 5, 12), selected: false, type: 'date' }, bubbles: true, composed: true })
    );
    await ready(el);
    events.length = 0;

    el.shadowRoot!.querySelector<HTMLElement>('[part="clear-button"]')!.click();
    await ready(el);

    expect(events.at(-1)?.source).toBe('clear');
    expect(events.at(-1)?.date).toBeNull();
  });

  it('should deselect the date when the selected day is picked again', async () => {
    const screen = render(html`<forge-date-time-picker value-mode="date"></forge-date-time-picker>`);
    const el = getEl(screen.container);
    await ready(el);
    const events = captureChanges(el);
    const select = (selected: boolean): void => {
      el.shadowRoot!.querySelector('forge-calendar')!.dispatchEvent(
        new CustomEvent('forge-calendar-date-select', { detail: { date: new Date(2026, 5, 12), selected, type: 'date' }, bubbles: true, composed: true })
      );
    };

    select(false);
    await ready(el);
    expect(events.at(-1)?.date).toEqual(new Date(2026, 5, 12));

    select(true);
    await ready(el);
    expect(events.at(-1)?.date).toBeNull();
  });
});
