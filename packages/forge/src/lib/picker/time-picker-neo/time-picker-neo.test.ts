import { html } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import type { OptionComponent } from '../../option/option/option.js';
import type { PopoverComponent } from '../../popover/popover.js';
import type { TimePickerNeoComponent } from './time-picker-neo.js';

import '../../input/time-input/time-input.js';
import './time-picker-neo.js';

const getOptions = (el: TimePickerNeoComponent): OptionComponent[] => Array.from(el.querySelectorAll<OptionComponent>('forge-option'));
const getLabels = (el: TimePickerNeoComponent): string[] => getOptions(el).map(option => option.textContent?.trim() ?? '');
const getOption = (el: TimePickerNeoComponent, label: string): OptionComponent => {
  const option = getOptions(el).find(o => o.textContent?.trim() === label);
  if (!option) {
    throw new Error(`No option labelled ${label}`);
  }
  return option;
};

const setup = async (template = html`<forge-time-picker-neo></forge-time-picker-neo>`): Promise<TimePickerNeoComponent> => {
  const screen = render(template);
  const el = screen.container.querySelector<TimePickerNeoComponent>('forge-time-picker-neo') as TimePickerNeoComponent;
  await el.updateComplete;
  return el;
};

describe('forge-time-picker-neo', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('options', () => {
    it('should have the listbox role', async () => {
      const el = await setup();
      expect(el.getAttribute('role')).toBe('listbox');
    });

    it('should render half hour options as light DOM children by default', async () => {
      const el = await setup();
      const options = getOptions(el);
      expect(options).toHaveLength(48);
      expect(options.every(option => option.parentElement === el)).toBe(true);
      expect(getLabels(el).slice(0, 3)).toEqual(['12:00 AM', '12:30 AM', '1:00 AM']);
      expect(getLabels(el).at(-1)).toBe('11:30 PM');
    });

    it('should generate options between min and max using step', async () => {
      const el = await setup(html`<forge-time-picker-neo min="09:00" max="10:00" step="900"></forge-time-picker-neo>`);
      expect(getLabels(el)).toEqual(['9:00 AM', '9:15 AM', '9:30 AM', '9:45 AM', '10:00 AM']);
    });

    it('should update the options when min, max, or step change', async () => {
      const el = await setup(html`<forge-time-picker-neo min="09:00" max="10:00" step="1800"></forge-time-picker-neo>`);
      el.max = '11:00';
      el.step = 3600;
      await el.updateComplete;
      expect(getLabels(el)).toEqual(['9:00 AM', '10:00 AM', '11:00 AM']);
    });

    it('should list times across midnight when min is after max', async () => {
      const el = await setup(html`<forge-time-picker-neo min="23:00" max="00:30"></forge-time-picker-neo>`);
      expect(getLabels(el)).toEqual(['11:00 PM', '11:30 PM', '12:00 AM', '12:30 AM']);
    });

    it('should format the options with a 24-hour CLDR pattern', async () => {
      const el = await setup(html`<forge-time-picker-neo min="13:00" max="14:00" format="HH:mm"></forge-time-picker-neo>`);
      expect(getLabels(el)).toEqual(['13:00', '13:30', '14:00']);
    });

    it('should format the options with a 12-hour CLDR pattern that includes seconds', async () => {
      const el = await setup(html`<forge-time-picker-neo min="13:00" max="13:01" step="30" format="h:mm:ss a"></forge-time-picker-neo>`);
      expect(getLabels(el)).toEqual(['1:00:00 PM', '1:00:30 PM', '1:01:00 PM']);
    });

    it('should fall back to the default format when the format is invalid', async () => {
      const el = await setup(html`<forge-time-picker-neo min="13:00" max="13:00" format="h:mm 'unclosed"></forge-time-picker-neo>`);
      expect(getLabels(el)).toEqual(['1:00 PM']);
    });

    it('should disable the options listed in disabledTimes', async () => {
      const el = await setup(html`<forge-time-picker-neo min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.disabledTimes = ['09:30', new Date(2020, 0, 1, 10, 0), '15:00'];
      await el.updateComplete;
      expect(getOptions(el).map(option => option.disabled)).toEqual([false, true, true]);
    });

    it('should use customTimes instead of the generated times', async () => {
      const el = await setup(html`<forge-time-picker-neo min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.customTimes = ['17:45', '06:15', '17:45', 'nope', new Date(2020, 0, 1, 12, 0)];
      await el.updateComplete;
      expect(getLabels(el)).toEqual(['5:45 PM', '6:15 AM', '12:00 PM']);
    });

    it('should list a Now option first when now is set', async () => {
      const el = await setup(html`<forge-time-picker-neo now min="09:00" max="09:30"></forge-time-picker-neo>`);
      expect(getLabels(el)).toEqual(['Now', '9:00 AM', '9:30 AM']);
    });
  });

  describe('selection', () => {
    it('should select the option that matches the value attribute', async () => {
      const el = await setup(html`<forge-time-picker-neo value="09:30:00" min="09:00" max="10:00"></forge-time-picker-neo>`);
      expect(getOptions(el).map(option => option.selected)).toEqual([false, true, false]);
    });

    it('should set the value and dispatch input and change events when an option is clicked', async () => {
      const el = await setup(html`<forge-time-picker-neo min="09:00" max="10:00"></forge-time-picker-neo>`);
      const events: string[] = [];
      el.addEventListener('input', () => events.push('input'));
      el.addEventListener('change', () => events.push('change'));
      await userEvent.click(getOption(el, '9:30 AM'));
      await el.updateComplete;
      expect(el.value).toBe('09:30');
      expect(el.values).toEqual(['09:30']);
      expect(events).toEqual(['input', 'change']);
      expect(getOption(el, '9:30 AM').selected).toBe(true);
    });

    it('should replace the selection in single mode', async () => {
      const el = await setup(html`<forge-time-picker-neo value="09:00" min="09:00" max="10:00"></forge-time-picker-neo>`);
      await userEvent.click(getOption(el, '10:00 AM'));
      await el.updateComplete;
      expect(el.values).toEqual(['10:00']);
      expect(getOption(el, '9:00 AM').selected).toBe(false);
    });

    it('should revert the selection when the change event is canceled', async () => {
      const el = await setup(html`<forge-time-picker-neo value="09:00" min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.addEventListener('change', evt => evt.preventDefault());
      await userEvent.click(getOption(el, '10:00 AM'));
      await el.updateComplete;
      expect(el.value).toBe('09:00');
    });

    it('should not select a disabled option', async () => {
      const el = await setup(html`<forge-time-picker-neo min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.disabledTimes = ['09:30'];
      await el.updateComplete;
      await userEvent.click(getOption(el, '9:30 AM'), { force: true });
      expect(el.value).toBe('');
    });

    it('should not select anything when the picker is disabled', async () => {
      const el = await setup(html`<forge-time-picker-neo disabled min="09:00" max="10:00"></forge-time-picker-neo>`);
      await userEvent.click(getOption(el, '9:30 AM'), { force: true });
      expect(el.value).toBe('');
      expect(el.getAttribute('aria-disabled')).toBe('true');
    });

    it('should select the active option with the keyboard', async () => {
      const el = await setup(html`<forge-time-picker-neo min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.focus();
      await userEvent.keyboard('{ArrowDown}{Enter}');
      await el.updateComplete;
      expect(el.value).toBe('09:30');
    });

    it('should move to the matching option when typing', async () => {
      const el = await setup(html`<forge-time-picker-neo min="09:00" max="11:00"></forge-time-picker-neo>`);
      el.focus();
      await userEvent.keyboard('10');
      await userEvent.keyboard('{Enter}');
      await el.updateComplete;
      expect(el.value).toBe('10:00');
    });

    it('should select the current time when the Now option is selected', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2024, 0, 1, 14, 37, 52));
      const el = await setup(html`<forge-time-picker-neo now></forge-time-picker-neo>`);
      await userEvent.click(getOption(el, 'Now'));
      await el.updateComplete;
      expect(el.value).toBe('14:37');
      expect(getOption(el, 'Now').selected).toBe(false);
    });

    it('should include seconds in the current time when step is not a whole number of minutes', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2024, 0, 1, 14, 37, 52));
      const el = await setup(html`<forge-time-picker-neo now step="30"></forge-time-picker-neo>`);
      await userEvent.click(getOption(el, 'Now'));
      expect(el.value).toBe('14:37:52');
    });
  });

  describe('multiple', () => {
    it('should toggle options and keep the values in time order', async () => {
      const el = await setup(html`<forge-time-picker-neo multiple min="09:00" max="10:00"></forge-time-picker-neo>`);
      await userEvent.click(getOption(el, '10:00 AM'));
      await userEvent.click(getOption(el, '9:00 AM'));
      await el.updateComplete;
      expect(el.values).toEqual(['09:00', '10:00']);
      expect(el.getAttribute('aria-multiselectable')).toBe('true');

      await userEvent.click(getOption(el, '10:00 AM'));
      await el.updateComplete;
      expect(el.values).toEqual(['09:00']);
    });

    it('should keep only the first value when multiple is turned off', async () => {
      const el = await setup(html`<forge-time-picker-neo multiple min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.values = ['09:00', '10:00'];
      await el.updateComplete;
      el.multiple = false;
      await el.updateComplete;
      expect(el.values).toEqual(['09:00']);
    });

    it('should select every enabled time with ctrl+a', async () => {
      const el = await setup(html`<forge-time-picker-neo multiple min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.disabledTimes = ['09:30'];
      await el.updateComplete;
      el.focus();
      await userEvent.keyboard('{Control>}a{/Control}');
      await el.updateComplete;
      expect(el.values).toEqual(['09:00', '10:00']);
    });

    it('should extend the selection to the focused time with shift+arrow', async () => {
      const el = await setup(html`<forge-time-picker-neo multiple min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.focus();
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
      await el.updateComplete;
      expect(el.values).toEqual(['09:00', '09:30']);
    });

    it('should select the range from the last selected time with shift+space', async () => {
      const el = await setup(html`<forge-time-picker-neo multiple min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.disabledTimes = ['09:30'];
      await el.updateComplete;
      await userEvent.click(getOption(el, '9:00 AM'));
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      await userEvent.keyboard('{Shift>} {/Shift}');
      await el.updateComplete;
      expect(el.values).toEqual(['09:00', '10:00']);
    });

    it('should select to the first and last times with ctrl+shift+home and end', async () => {
      const el = await setup(html`<forge-time-picker-neo multiple min="09:00" max="10:00"></forge-time-picker-neo>`);
      await userEvent.click(getOption(el, '9:30 AM'));
      await userEvent.keyboard('{Control>}{Shift>}{End}{/Shift}{/Control}');
      await el.updateComplete;
      expect(el.values).toEqual(['09:30', '10:00']);
    });

    it('should not extend the selection with shift+arrow when multiple is not set', async () => {
      const el = await setup(html`<forge-time-picker-neo min="09:00" max="10:00"></forge-time-picker-neo>`);
      el.focus();
      await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
      await el.updateComplete;
      expect(el.values).toEqual([]);
    });
  });

  describe('form association', () => {
    const createForm = async (picker: string): Promise<{ form: HTMLFormElement; el: TimePickerNeoComponent }> => {
      const screen = render(html`<form>${picker ? html`` : ''}</form>`);
      const form = screen.container.querySelector('form') as HTMLFormElement;
      form.innerHTML = picker;
      const el = form.querySelector<TimePickerNeoComponent>('forge-time-picker-neo') as TimePickerNeoComponent;
      await el.updateComplete;
      return { form, el };
    };

    it('should submit the value under its name', async () => {
      const { form } = await createForm('<forge-time-picker-neo name="start" value="9:30"></forge-time-picker-neo>');
      expect(new FormData(form).get('start')).toBe('09:30');
    });

    it('should submit every value when multiple', async () => {
      const { form, el } = await createForm('<forge-time-picker-neo name="slots" multiple></forge-time-picker-neo>');
      el.values = ['09:00', '10:15'];
      await el.updateComplete;
      expect(new FormData(form).getAll('slots')).toEqual(['09:00', '10:15']);
    });

    it('should be invalid when required and empty', async () => {
      const { el } = await createForm('<forge-time-picker-neo required></forge-time-picker-neo>');
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
      el.value = '09:00';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid when the value is outside min and max', async () => {
      const { el } = await createForm('<forge-time-picker-neo min="09:00" max="10:00" value="11:00"></forge-time-picker-neo>');
      expect(el.validity.rangeOverflow).toBe(true);
      el.value = '08:00';
      await el.updateComplete;
      expect(el.validity.rangeUnderflow).toBe(true);
    });

    it('should be valid inside a range that crosses midnight and invalid outside of it', async () => {
      const { el } = await createForm('<forge-time-picker-neo min="22:00" max="02:00" value="23:30"></forge-time-picker-neo>');
      expect(el.checkValidity()).toBe(true);
      el.value = '01:00';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
      el.value = '12:00';
      await el.updateComplete;
      expect(el.validity.rangeUnderflow).toBe(true);
      expect(el.validity.rangeOverflow).toBe(true);
    });

    it('should be invalid when the value is not a time', async () => {
      const { el } = await createForm('<forge-time-picker-neo value="lunch"></forge-time-picker-neo>');
      expect(el.validity.badInput).toBe(true);
    });

    it('should restore the initial value when the form is reset', async () => {
      const { form, el } = await createForm('<forge-time-picker-neo value="09:00"></forge-time-picker-neo>');
      el.value = '10:00';
      await el.updateComplete;
      form.reset();
      await el.updateComplete;
      expect(el.value).toBe('09:00');
    });

    it('should be disabled by a disabled fieldset', async () => {
      const screen = render(html`<fieldset disabled><forge-time-picker-neo></forge-time-picker-neo></fieldset>`);
      const el = screen.container.querySelector<TimePickerNeoComponent>('forge-time-picker-neo') as TimePickerNeoComponent;
      await el.updateComplete;
      expect(el.disabled).toBe(true);
    });
  });

  describe('size', () => {
    const getOptionRoot = (option: OptionComponent): HTMLElement => option.shadowRoot?.querySelector('[part="root"]') as HTMLElement;

    it('should size the options as medium by default', async () => {
      const el = await setup();
      const [option] = getOptions(el);
      await option.updateComplete;
      expect(option.size).toBe('medium');
      expect(getOptionRoot(option).offsetHeight).toBe(40);
    });

    it('should size the options with the size property', async () => {
      const el = await setup(html`<forge-time-picker-neo size="small"></forge-time-picker-neo>`);
      const [option] = getOptions(el);
      await option.updateComplete;
      expect(option.size).toBe('small');
      expect(getOptionRoot(option).offsetHeight).toBe(32);
    });

    it('should use the size of the time input that it is placed in unless it sets its own', async () => {
      const screen = render(html`
        <forge-time-input size="large">
          <forge-time-picker-neo slot="picker"></forge-time-picker-neo>
          <forge-time-picker-neo slot="picker" size="small"></forge-time-picker-neo>
        </forge-time-input>
      `);
      const [inherited, explicit] = Array.from(screen.container.querySelectorAll<TimePickerNeoComponent>('forge-time-picker-neo'));
      await inherited.updateComplete;
      await explicit.updateComplete;
      await vi.waitFor(() => expect(getOptions(inherited)[0].size).toBe('large'));
      expect(getOptions(explicit)[0].size).toBe('small');
    });
  });

  describe('modal', () => {
    const setupModal = async (open = false): Promise<{ el: TimePickerNeoComponent; button: HTMLButtonElement; popover: PopoverComponent }> => {
      const screen = render(html`
        <button id="trigger">Pick a time</button>
        <forge-time-picker-neo modal anchor="trigger" min="09:00" max="10:00" ?open=${open} aria-label="Start time"></forge-time-picker-neo>
      `);
      const el = screen.container.querySelector<TimePickerNeoComponent>('forge-time-picker-neo') as TimePickerNeoComponent;
      await el.updateComplete;
      const popover = el.shadowRoot?.querySelector('forge-popover') as PopoverComponent;
      return { el, button: screen.container.querySelector('button') as HTMLButtonElement, popover };
    };

    it('should render the list in a popover that is closed by default', async () => {
      const { el, popover } = await setupModal();
      expect(popover).toBeTruthy();
      expect(popover.open).toBe(false);
      expect(el.getAttribute('aria-hidden')).toBe('true');
      expect(el.tabIndex).toBe(-1);
    });

    it('should open the popover when open is set', async () => {
      const { el, popover } = await setupModal();
      el.open = true;
      await el.updateComplete;
      expect(popover.open).toBe(true);
      expect(el.hasAttribute('aria-hidden')).toBe(false);
      expect(el.tabIndex).toBe(0);
    });

    it('should mark the anchor as a listbox popup', async () => {
      const { button } = await setupModal();
      expect(button.getAttribute('aria-haspopup')).toBe('listbox');
    });

    it('should dispatch a toggle event when the popover opens and closes', async () => {
      const { el } = await setupModal();
      const states: string[] = [];
      el.addEventListener('toggle', evt => states.push((evt as ToggleEvent).newState));
      el.open = true;
      await vi.waitFor(() => expect(states).toEqual(['open']));
      el.open = false;
      await vi.waitFor(() => expect(states).toEqual(['open', 'closed']));
    });

    it('should focus the selected option when opened', async () => {
      const { el } = await setupModal();
      el.value = '09:30';
      el.open = true;
      await vi.waitFor(() => expect(document.activeElement).toBe(el));
      await userEvent.keyboard('{ArrowDown}{Enter}');
      await el.updateComplete;
      expect(el.value).toBe('10:00');
    });

    it('should return focus to the element that had focus when it opened', async () => {
      const { el, button } = await setupModal();
      button.focus();
      el.open = true;
      await vi.waitFor(() => expect(document.activeElement).toBe(el));
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(document.activeElement).toBe(button));
    });

    it('should close the popover when a time is selected', async () => {
      const { el } = await setupModal(true);
      await vi.waitFor(() => expect(getOption(el, '9:30 AM')).toBeTruthy());
      await userEvent.click(getOption(el, '9:30 AM'));
      await el.updateComplete;
      expect(el.open).toBe(false);
      expect(el.value).toBe('09:30');
    });

    it('should stay open when a time is selected and multiple is set', async () => {
      const { el } = await setupModal(true);
      el.multiple = true;
      await el.updateComplete;
      await userEvent.click(getOption(el, '9:30 AM'));
      await el.updateComplete;
      expect(el.open).toBe(true);
    });

    it('should close the popover with the escape key', async () => {
      const { el } = await setupModal(true);
      await vi.waitFor(() => expect(document.activeElement).toBe(el));
      await userEvent.keyboard('{Escape}');
      await vi.waitFor(() => expect(el.open).toBe(false));
    });

    it('should close when disabled', async () => {
      const { el } = await setupModal(true);
      el.disabled = true;
      await el.updateComplete;
      expect(el.open).toBe(false);
    });

    it('should mark the anchor as expanded while the popover is open', async () => {
      const { el, button } = await setupModal();
      expect(button.getAttribute('aria-expanded')).toBe('false');
      el.open = true;
      await el.updateComplete;
      expect(button.getAttribute('aria-expanded')).toBe('true');
    });

    it('should not move focus when initial-focus is none', async () => {
      const { el, button } = await setupModal();
      el.initialFocus = 'none';
      button.focus();
      el.open = true;
      await el.updateComplete;
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(document.activeElement).toBe(button);
    });

    it('should focus the last time when initial-focus is last', async () => {
      const { el } = await setupModal();
      el.initialFocus = 'last';
      el.open = true;
      await vi.waitFor(() => expect(document.activeElement).toBe(el));
      await userEvent.keyboard('{Enter}');
      await el.updateComplete;
      expect(el.value).toBe('10:00');
    });

    describe('trigger', () => {
      const setupTrigger = async (): Promise<{ el: TimePickerNeoComponent; button: HTMLButtonElement }> => {
        const screen = render(html`
          <button id="trigger">Pick a time</button>
          <forge-time-picker-neo modal trigger="trigger" min="09:00" max="10:00" aria-label="Start time"></forge-time-picker-neo>
        `);
        const el = screen.container.querySelector<TimePickerNeoComponent>('forge-time-picker-neo') as TimePickerNeoComponent;
        await el.updateComplete;
        return { el, button: screen.container.querySelector('button') as HTMLButtonElement };
      };

      it('should open and close the popover when the trigger is clicked', async () => {
        const { el, button } = await setupTrigger();
        await userEvent.click(button);
        await vi.waitFor(() => expect(el.open).toBe(true));
        await userEvent.click(button);
        await vi.waitFor(() => expect(el.open).toBe(false));
      });

      it('should mark the trigger as a listbox popup', async () => {
        const { button } = await setupTrigger();
        expect(button.getAttribute('aria-haspopup')).toBe('listbox');
        expect(button.getAttribute('aria-expanded')).toBe('false');
      });

      it('should open and focus the first time when arrow down is pressed on the trigger', async () => {
        const { el, button } = await setupTrigger();
        button.focus();
        await userEvent.keyboard('{ArrowDown}');
        await vi.waitFor(() => expect(el.open).toBe(true));
        await vi.waitFor(() => expect(document.activeElement).toBe(el));
        await userEvent.keyboard('{Enter}');
        await el.updateComplete;
        expect(el.value).toBe('09:00');
      });

      it('should open and focus the last time when arrow up is pressed on the trigger', async () => {
        const { el, button } = await setupTrigger();
        button.focus();
        await userEvent.keyboard('{ArrowUp}');
        await vi.waitFor(() => expect(el.open).toBe(true));
        await vi.waitFor(() => expect(document.activeElement).toBe(el));
        await userEvent.keyboard('{Enter}');
        await el.updateComplete;
        expect(el.value).toBe('10:00');
      });

      it('should dispatch a cancelable beforetoggle event when the trigger is clicked', async () => {
        const { el, button } = await setupTrigger();
        el.addEventListener('beforetoggle', evt => evt.preventDefault());
        await userEvent.click(button);
        await new Promise(resolve => setTimeout(resolve, 100));
        expect(el.open).toBe(false);
      });

      it('should stop responding to the trigger when it is removed', async () => {
        const { el, button } = await setupTrigger();
        el.trigger = null;
        await el.updateComplete;
        button.focus();
        await userEvent.keyboard('{ArrowDown}');
        await new Promise(resolve => setTimeout(resolve, 100));
        expect(el.open).toBe(false);
      });
    });

    it('should render the list inline when modal is turned off', async () => {
      const { el } = await setupModal();
      el.modal = false;
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('forge-popover')).toBeNull();
      expect(el.hasAttribute('aria-hidden')).toBe(false);
      expect(el.tabIndex).toBe(0);
    });
  });
});
