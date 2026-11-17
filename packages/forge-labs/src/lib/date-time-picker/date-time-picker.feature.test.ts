import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber/browser';
import { expect } from 'vitest';
import { type Locator, page, userEvent } from 'vitest/browser';
import { at, calendarDayName, type IClockTime, restoreToday, setToday, timeKeys, typeSlowly } from '../../testing/gherkin.js';
import type { IDateTimePickerComponent } from './date-time-picker.js';
import type { IDateTimePickerRange } from './date-time-picker-constants.js';
import { defineDateTimePickerComponent } from './index.js';

defineDateTimePickerComponent();

const feature = await loadFeature('./date-time-picker.feature');

let picker: IDateTimePickerComponent;
let form: HTMLFormElement | undefined;
let focusedRoles: (string | null)[] = [];

async function settle(): Promise<void> {
  await picker.updateComplete;
  await new Promise(resolve => requestAnimationFrame(resolve));
}

async function renderPicker(attributes: Record<string, string> = {}, { inForm = false } = {}): Promise<void> {
  picker = document.createElement('forge-date-time-picker');
  picker.setAttribute('value-mode', 'date');
  Object.entries(attributes).forEach(([name, value]) => picker.setAttribute(name, value));
  form = inForm ? document.createElement('form') : undefined;
  (form ?? document.body).append(picker);
  if (form) {
    document.body.append(form);
  }
  await settle();
}

const TABS_TO_CHECK = 6;

function focusedElement(): Element | null {
  let element = document.activeElement;
  while (element?.shadowRoot?.activeElement) {
    element = element.shadowRoot.activeElement;
  }
  return element;
}

const dayCell = (date: Date): Locator => page.getByRole('gridcell', { name: new RegExp(calendarDayName(date)) });

describeFeature(feature, ({ Background, Rule, AfterEachScenario, defineSteps }) => {
  AfterEachScenario(() => restoreToday());

  defineSteps(({ Given, When, Step }) => {
    Given('today is {calendarDate}', (_ctx, today: Date) => setToday(today));

    Given('a date and time picker that allows dates from {string} to {string}', async (_ctx, min: string, max: string) => {
      await renderPicker({ min, max });
    });
    Given('a date and time picker named {string} in a form', async (_ctx, name: string) => {
      await renderPicker({ name }, { inForm: true });
    });
    Given('a date and time range picker named {string} in a form', async (_ctx, name: string) => {
      await renderPicker({ name, 'date-mode': 'range', 'time-mode': 'range' }, { inForm: true });
    });
    Given('a date range picker with the {string} attribute', async (_ctx, attribute: string) => {
      await renderPicker({ 'date-mode': 'range', [attribute]: '' });
    });
    Given('a date and time picker', async () => {
      await renderPicker();
    });
    Given('a read-only time slot picker set to {calendarDate} at {clockTime}', async (_ctx, date: Date, time: IClockTime) => {
      await renderPicker({ readonly: '', 'time-mode': 'slots' });
      picker.value = at(date, time);
      await settle();
    });
    Given('a date range picker with a Today button labelled {string}', async (_ctx, label: string) => {
      picker = document.createElement('forge-date-time-picker');
      picker.setAttribute('date-mode', 'range');
      picker.setAttribute('today-button', '');
      picker.append(Object.assign(document.createElement('span'), { slot: 'today-button-text', textContent: label }));
      document.body.append(picker);
      await settle();
    });
    Given('a date range picker', async () => {
      await renderPicker({ 'date-mode': 'range' });
    });
    Given('a date and time picker with the {string} attribute', async (_ctx, attribute: string) => {
      await renderPicker({ [attribute]: '' });
    });
    Given('a required date and time picker set to {calendarDate} at {clockTime}', async (_ctx, date: Date, time: IClockTime) => {
      await renderPicker({ required: '' });
      picker.value = at(date, time);
      await settle();
    });

    When('the user picks {calendarDate} at {clockTime}', async (_ctx, date: Date, time: IClockTime) => {
      await userEvent.click(dayCell(date));
      await userEvent.click(page.getByRole('combobox', { name: 'Time' }));
      await typeSlowly(timeKeys(time));
      await userEvent.keyboard('{Tab}');
      await settle();
    });
    When(
      'the app sets the range from {calendarDate} at {clockTime} to {calendarDate} at {clockTime}',
      async (_ctx, fromDate: Date, fromTime: IClockTime, toDate: Date, toTime: IClockTime) => {
        picker.value = { from: at(fromDate, fromTime), to: at(toDate, toTime) } as IDateTimePickerRange;
        await settle();
      }
    );
    When('the user tabs forward from the {string} button', async (_ctx, name: string) => {
      page.getByRole('button', { name }).element().focus();
      focusedRoles = [];
      for (let tab = 0; tab < TABS_TO_CHECK; tab++) {
        await userEvent.keyboard('{Tab}');
        focusedRoles.push(focusedElement()?.getAttribute('role') ?? null);
      }
    });
    When('the app switches the picker to pick a date range', async () => {
      picker.dateMode = 'range';
      await settle();
    });

    Step('{calendarDate} and {calendarDate} can be picked', async (_ctx, first: Date, second: Date) => {
      await expect.element(dayCell(first)).toHaveAttribute('aria-disabled', 'false');
      await expect.element(dayCell(second)).toHaveAttribute('aria-disabled', 'false');
    });
    Step('{calendarDate} and {calendarDate} cannot be picked', async (_ctx, first: Date, second: Date) => {
      await expect.element(dayCell(first)).toHaveAttribute('aria-disabled', 'true');
      await expect.element(dayCell(second)).toHaveAttribute('aria-disabled', 'true');
    });
    Step('the picker holds {calendarDate} at {clockTime}', (_ctx, date: Date, time: IClockTime) => {
      expect(picker.value).toEqual(at(date, time));
    });
    Step('the picker is valid', () => {
      expect(picker.validationMessage).toBe('');
      expect(picker.checkValidity()).toBe(true);
    });
    Step('the form submits {string} as {string}', (_ctx, name: string, expected: string) => {
      expect(new FormData(form).get(name)).toBe(expected);
    });
    Step('no quick-range presets are shown', () => {
      expect(page.getByRole('group', { name: 'Quick date ranges' }).elements()).toHaveLength(0);
    });
    Step('the {string} quick-range preset is shown', async (_ctx, preset: string) => {
      await expect.element(page.getByRole('group', { name: 'Quick date ranges' }).getByRole('button', { name: preset })).toBeVisible();
    });
    Step('the calendar header is not shown', () => {
      expect(page.getByRole('button', { name: 'Previous month' }).elements()).toHaveLength(0);
    });
    Step('a day in the calendar has keyboard focus', () => {
      expect(focusedRoles).toContain('gridcell');
    });
    Step('no listed time is announced as unavailable', () => {
      const options = page.getByRole('option').elements();
      expect(options.length).toBeGreaterThan(0);
      options.forEach(option => expect(option.getAttribute('aria-disabled')).toBe('false'));
    });
    Step('the list of times is announced as read-only', async () => {
      await expect.element(page.getByRole('listbox')).toHaveAttribute('aria-readonly', 'true');
    });
    Step('the Today button is named {string}', async (_ctx, name: string) => {
      await expect.element(page.getByRole('button', { name })).toBeVisible();
    });
    Step('the picker has no value', () => {
      expect(picker.value).toBeNull();
    });
    Step('the picker reports that a value is missing', () => {
      expect(picker.validity.valueMissing).toBe(true);
    });
  });

  Background(() => {});

  Rule('Date-only limits include the whole first and last day', ({ RuleScenario }) => {
    RuleScenario('The first and last allowed days can be picked', () => {});
    RuleScenario('A time on the first allowed day is valid', () => {});
    RuleScenario('A time on the last allowed day is valid', () => {});
  });

  Rule('Forms receive the local date and time the user picked', ({ RuleScenario }) => {
    RuleScenario('Submitting a date and time', () => {});
    RuleScenario('Submitting a date and time range', () => {});
  });

  Rule('Markup can turn off the quick-range presets and the calendar header', ({ RuleScenario }) => {
    RuleScenario('Hiding the quick-range presets', () => {});
    RuleScenario('Showing the quick-range presets by default', () => {});
    RuleScenario('Hiding the calendar header', () => {});
  });

  Rule('People who use a keyboard can reach the days in an inline picker', ({ RuleScenario }) => {
    RuleScenario('Tabbing from the calendar header reaches a day', () => {});
  });

  Rule('A read-only picker stays readable with assistive technology', ({ RuleScenario }) => {
    RuleScenario('The listed times are not announced as unavailable', () => {});
  });

  Rule('A label supplied for the Today button is not replaced', ({ RuleScenario }) => {
    RuleScenario('A translated Today button', () => {});
  });

  Rule('Changing what kind of date is picked clears the value', ({ RuleScenario }) => {
    RuleScenario('Switching from a single date to a date range', () => {});
  });
});
