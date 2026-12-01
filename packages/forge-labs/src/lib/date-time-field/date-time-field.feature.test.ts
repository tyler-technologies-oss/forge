import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber/browser';
import { expect, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { at, type IClockTime } from '../../testing/gherkin.js';
import type { IDateTimePickerComponent } from '../date-time-picker/date-time-picker.js';
import type { IDateTimeFieldComponent } from './date-time-field.js';
import { DATE_TIME_FIELD_CONSTANTS } from './date-time-field-constants.js';
import { defineDateTimeFieldComponent } from './index.js';

defineDateTimeFieldComponent();

const feature = await loadFeature('./date-time-field.feature');
const PICKER_ID = 'appointment-picker';

let field: IDateTimeFieldComponent;
let picker: IDateTimePickerComponent;
let input: HTMLInputElement;
let changes: Event[];

async function settle(): Promise<void> {
  for (let pass = 0; pass < 2; pass++) {
    await Promise.all([field.updateComplete, picker.updateComplete]);
    await new Promise(resolve => requestAnimationFrame(resolve));
  }
}

async function renderLinkedField({ byReference = false, readonly = false, required = false, ownMenuButton = '' } = {}): Promise<void> {
  field = document.createElement('forge-date-time-field');
  field.readonly = readonly;
  field.required = required;
  field.setAttribute('value-mode', 'date');
  const textField = document.createElement('forge-text-field');
  const label = Object.assign(document.createElement('label'), { slot: 'label', textContent: 'Appointment' });
  input = Object.assign(document.createElement('input'), { type: 'text' });
  textField.append(label, input);
  if (ownMenuButton) {
    const button = Object.assign(document.createElement('forge-icon-button'), { slot: 'end' });
    button.setAttribute('aria-label', ownMenuButton);
    button.setAttribute('aria-haspopup', 'menu');
    textField.append(button);
  }
  field.append(textField);

  picker = document.createElement('forge-date-time-picker');
  picker.id = PICKER_ID;
  picker.setAttribute('value-mode', 'date');
  if (!byReference) {
    field.setAttribute('picker', PICKER_ID);
  }
  document.body.append(field, picker);
  if (byReference) {
    field.pickerElement = picker;
  }

  changes = [];
  field.addEventListener(DATE_TIME_FIELD_CONSTANTS.events.CHANGE, event => changes.push(event));
  await settle();
}

describeFeature(feature, ({ Rule, defineSteps }) => {
  defineSteps(({ Given, When, Step }) => {
    Given('a date and time field linked to a picker', () => renderLinkedField());
    Given('a read-only date and time field linked to a picker', () => renderLinkedField({ readonly: true }));
    Given('a required date and time field linked to a picker', () => renderLinkedField({ required: true }));
    Given('a date and time field linked to a picker by element reference', () => renderLinkedField({ byReference: true }));

    Given("a date and time field linked to a picker by element reference, with a developer's {string} button that opens a menu", (_ctx, name: string) =>
      renderLinkedField({ byReference: true, ownMenuButton: name })
    );

    When('the app checks the field for errors', async () => {
      field.reportValidity();
      await settle();
    });
    When('the app unlinks the picker from the field', async () => {
      field.pickerElement = null;
      await settle();
    });
    When("the app sets the picker's value to {calendarDate} at {clockTime}", async (_ctx, date: Date, time: IClockTime) => {
      picker.value = at(date, time);
      await settle();
    });
    When('the user presses Enter on the {string} button', async (_ctx, name: string) => {
      page.getByRole('button', { name }).element().focus();
      await userEvent.keyboard('{Enter}');
    });
    When('the user opens the picker with the Down Arrow key', async () => {
      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(picker.matches(':focus-within')).toBe(true));
    });
    When('the field is moved to another part of the page', async () => {
      const section = document.createElement('section');
      document.body.append(section);
      section.append(field);
      await settle();
    });

    Step('the user presses Escape', async () => {
      await userEvent.keyboard('{Escape}');
      await vi.waitFor(() => expect(field.open).toBe(false));
    });
    Step("keyboard focus is in the field's input", async () => {
      await vi.waitFor(() => expect(document.activeElement).toBe(input));
    });
    Step('the field shows {string}', (_ctx, expected: string) => {
      expect(input.value).toBe(expected);
    });
    Step('the field does not report a change', () => {
      expect(changes).toHaveLength(0);
    });
    Step('keyboard focus is inside the picker', async () => {
      await vi.waitFor(() => expect(picker.matches(':focus-within')).toBe(true));
    });
    Step('the {string} button is disabled', async (_ctx, name: string) => {
      await expect.element(page.getByRole('button', { name })).toHaveAttribute('disabled');
    });
    Step('an alert says {string}', async (_ctx, message: string) => {
      await expect.element(page.getByRole('alert')).toHaveTextContent(message);
    });
    Step('the {string} button opens a menu again', async (_ctx, name: string) => {
      const button = page.getByRole('button', { name });
      await expect.element(button).toHaveAttribute('aria-haspopup', 'menu');
      await expect.element(button).not.toHaveAttribute('aria-expanded');
    });
    Step('the field is still linked to the picker', async () => {
      expect(field.pickerElement).toBe(picker);
      await expect.element(page.getByRole('button', { name: 'Toggle date and time picker' })).toBeVisible();
    });
  });

  Rule("The field shows the linked picker's value, however it changed", ({ RuleScenario }) => {
    RuleScenario("The app sets the picker's value", () => {});
  });

  Rule('Opening the picker from the keyboard moves focus into it', ({ RuleScenario }) => {
    RuleScenario('Pressing Enter on the toggle button', () => {});
  });

  Rule('A field gives back the toggle button a developer supplied', ({ RuleScenario }) => {
    RuleScenario("Unlinking the picker from a field that has the developer's own toggle button", () => {});
  });

  Rule('A validation error is announced without moving focus', ({ RuleScenario }) => {
    RuleScenario('Checking a required field that is empty', () => {});
  });

  Rule('Closing the picker from the keyboard returns focus to the field', ({ RuleScenario }) => {
    RuleScenario('Pressing Escape inside the picker', () => {});
  });

  Rule('A read-only field does not offer a toggle that does nothing', ({ RuleScenario }) => {
    RuleScenario('The toggle button of a read-only field', () => {});
  });

  Rule('A field keeps its picker when it moves', ({ RuleScenario }) => {
    RuleScenario('Moving a field linked by element reference', () => {});
  });
});
