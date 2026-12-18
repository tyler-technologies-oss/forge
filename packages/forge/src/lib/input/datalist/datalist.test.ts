import { html } from 'lit';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import type { TextInputComponent } from '../text-input/text-input.js';
import type { DatalistComponent } from './datalist.js';

import '../../calendar/calendar.js';
import '../chip-input/chip-input.js';
import '../color-input/color-input.js';
import '../date-input/date-input.js';
import '../datetime-input/datetime-input.js';
import '../file-input/file-input.js';
import '../number-input/number-input.js';
import '../password-input/password-input.js';
import '../select-input/select-input.js';
import '../time-input/time-input.js';
import '../text-input/text-input.js';
import '../textarea/textarea.js';
import './datalist.js';

type SuggestedInput = HTMLElement & { value: string; updateComplete: Promise<boolean> };

const FRUIT_OPTIONS = html`
  <forge-option value="apple">Apple</forge-option>
  <forge-option value="apricot">Apricot</forge-option>
  <forge-option value="banana">Banana</forge-option>
  <forge-option value="cherry" disabled>Cherry</forge-option>
`;

const setup = async (options = FRUIT_OPTIONS): Promise<{ screen: ReturnType<typeof render>; input: TextInputComponent; datalist: DatalistComponent }> => {
  const screen = render(html`
    <forge-text-input label="Fruit" list="fruit"></forge-text-input>
    <forge-datalist id="fruit">${options}</forge-datalist>
  `);
  const input = screen.container.querySelector('forge-text-input') as TextInputComponent;
  const datalist = screen.container.querySelector('forge-datalist') as DatalistComponent;
  await input.updateComplete;
  await datalist.updateComplete;
  return { screen, input, datalist };
};

const getControl = (input: TextInputComponent): HTMLInputElement => input.shadowRoot?.querySelector('input') as HTMLInputElement;

const getVisibleOptions = (datalist: DatalistComponent): string[] =>
  Array.from(datalist.querySelectorAll('forge-option'))
    .filter(option => !option.hidden)
    .map(option => option.textContent?.trim() ?? '');

const getListIcon = (input: HTMLElement): HTMLElement | null => input.shadowRoot?.querySelector<HTMLElement>('[part="list-icon"]') ?? null;

const type = async (input: TextInputComponent, text: string): Promise<void> => {
  await userEvent.click(getControl(input));
  await userEvent.keyboard(text);
};

const collectAnimations = (root: Element | ShadowRoot): Animation[] => {
  const elements = root instanceof Element ? [root, ...root.querySelectorAll('*')] : Array.from(root.querySelectorAll('*'));
  return elements.flatMap(element => [...element.getAnimations(), ...(element.shadowRoot ? collectAnimations(element.shadowRoot) : [])]);
};

const settleAnimations = async (...roots: Array<Element | null>): Promise<void> => {
  const animations = roots
    .flatMap(root => (root ? collectAnimations(root) : []))
    .filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity);
  await Promise.allSettled(animations.map(animation => animation.finished));
};

describe('Datalist', () => {
  it('should initialize with a shadow root', async () => {
    const { datalist } = await setup();
    expect(datalist.shadowRoot).not.toBeNull();
  });

  it('should be closed by default', async () => {
    const { datalist } = await setup();
    expect(datalist.open).toBe(false);
  });

  it('should open with all options when the arrow down key is pressed', async () => {
    const { input, datalist } = await setup();
    await userEvent.click(getControl(input));
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    expect(getVisibleOptions(datalist)).toEqual(['Apple', 'Apricot', 'Banana', 'Cherry']);
  });

  it('should open with all options when the input gains focus', async () => {
    const { input, datalist } = await setup();
    getControl(input).focus();
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    expect(getVisibleOptions(datalist)).toEqual(['Apple', 'Apricot', 'Banana', 'Cherry']);
  });

  it('should filter the options by the existing value when the input gains focus', async () => {
    const { input, datalist } = await setup();
    input.value = 'ban';
    getControl(input).focus();
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    expect(getVisibleOptions(datalist)).toEqual(['Banana']);
  });

  it('should not open when a disabled input is focused', async () => {
    const { input, datalist } = await setup();
    input.disabled = true;
    await input.updateComplete;
    input.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
    await datalist.updateComplete;
    expect(datalist.open).toBe(false);
  });

  it('should reopen when the input is focused again after losing focus', async () => {
    const { input, datalist } = await setup();
    getControl(input).focus();
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    getControl(input).blur();
    await vi.waitFor(() => expect(datalist.open).toBe(false));
    getControl(input).focus();
    await vi.waitFor(() => expect(datalist.open).toBe(true));
  });

  it('should filter the options as the user types', async () => {
    const { input, datalist } = await setup();
    await type(input, 'ap');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    expect(getVisibleOptions(datalist)).toEqual(['Apple', 'Apricot']);
  });

  it('should match the option value as well as its text', async () => {
    const { input, datalist } = await setup(html`<forge-option value="NY">New York</forge-option><forge-option value="CA">California</forge-option>`);
    await type(input, 'ca');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    expect(getVisibleOptions(datalist)).toEqual(['California']);
  });

  it('should close when no options match', async () => {
    const { input, datalist } = await setup();
    await type(input, 'ap');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    await userEvent.keyboard('z');
    await vi.waitFor(() => expect(datalist.open).toBe(false));
  });

  it('should select an option when clicked', async () => {
    const { input, datalist } = await setup();
    const onChange = vi.fn();
    input.addEventListener('change', onChange);
    await type(input, 'b');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    await userEvent.click(datalist.querySelector('forge-option[value="banana"]') as HTMLElement);
    await vi.waitFor(() => expect(input.value).toBe('banana'));
    expect(onChange).toHaveBeenCalledOnce();
    expect(datalist.open).toBe(false);
  });

  it('should dispatch an input event from the input when an option is selected', async () => {
    const { input, datalist } = await setup();
    await type(input, 'b');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    const onInput = vi.fn();
    input.addEventListener('input', onInput);
    await userEvent.click(datalist.querySelector('forge-option[value="banana"]') as HTMLElement);
    expect(onInput).toHaveBeenCalledOnce();
  });

  it('should not reopen after an option is selected', async () => {
    const { input, datalist } = await setup();
    await type(input, 'a');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    await userEvent.click(datalist.querySelector('forge-option[value="apple"]') as HTMLElement);
    await input.updateComplete;
    expect(datalist.open).toBe(false);
  });

  it('should select the active option with the keyboard', async () => {
    const { input, datalist } = await setup();
    await userEvent.click(getControl(input));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await vi.waitFor(() => expect(input.value).toBe('apricot'));
    expect(datalist.open).toBe(false);
  });

  it('should skip disabled options when navigating with the keyboard', async () => {
    const { input } = await setup();
    await userEvent.click(getControl(input));
    await userEvent.keyboard('{ArrowUp}{Enter}');
    await vi.waitFor(() => expect(input.value).toBe('banana'));
  });

  it('should not select a disabled option when clicked', async () => {
    const { input, datalist } = await setup();
    await userEvent.click(getControl(input));
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    (datalist.querySelector('forge-option[value="cherry"]') as HTMLElement).click();
    expect(input.value).toBe('');
    expect(datalist.open).toBe(true);
  });

  it('should close when the input loses focus', async () => {
    const { input, datalist } = await setup();
    await type(input, 'a');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    await userEvent.tab();
    await vi.waitFor(() => expect(datalist.open).toBe(false));
  });

  describe('size', () => {
    const getOptionSizes = (datalist: DatalistComponent): string[] => Array.from(datalist.querySelectorAll('forge-option')).map(option => option.size);

    it('should use the size of the input that it is attached to', async () => {
      const screen = render(html`
        <forge-text-input label="Fruit" list="fruit" size="large"></forge-text-input>
        <forge-datalist id="fruit">${FRUIT_OPTIONS}</forge-datalist>
      `);
      const input = screen.container.querySelector('forge-text-input') as TextInputComponent;
      const datalist = screen.container.querySelector('forge-datalist') as DatalistComponent;
      await input.updateComplete;
      getControl(input).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await vi.waitFor(() => expect(new Set(getOptionSizes(datalist))).toEqual(new Set(['large'])));
    });

    it('should use its own size instead of the size of the input when it is set', async () => {
      const screen = render(html`
        <forge-text-input label="Fruit" list="fruit" size="large"></forge-text-input>
        <forge-datalist id="fruit" size="small">${FRUIT_OPTIONS}</forge-datalist>
      `);
      const input = screen.container.querySelector('forge-text-input') as TextInputComponent;
      const datalist = screen.container.querySelector('forge-datalist') as DatalistComponent;
      await input.updateComplete;
      getControl(input).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await vi.waitFor(() => expect(new Set(getOptionSizes(datalist))).toEqual(new Set(['small'])));
    });

    it('should use the size of whichever input is active when it is shared', async () => {
      const screen = render(html`
        <forge-text-input label="First" list="fruit" size="small"></forge-text-input>
        <forge-text-input label="Second" list="fruit" size="extra-large"></forge-text-input>
        <forge-datalist id="fruit">${FRUIT_OPTIONS}</forge-datalist>
      `);
      const [first, second] = Array.from(screen.container.querySelectorAll<TextInputComponent>('forge-text-input'));
      const datalist = screen.container.querySelector('forge-datalist') as DatalistComponent;
      await first.updateComplete;
      await second.updateComplete;

      getControl(first).focus();
      await vi.waitFor(() => expect(new Set(getOptionSizes(datalist))).toEqual(new Set(['small'])));
      getControl(second).focus();
      await vi.waitFor(() => expect(new Set(getOptionSizes(datalist))).toEqual(new Set(['extra-large'])));
    });
  });

  describe('selected option', () => {
    const getSelected = (datalist: DatalistComponent): string[] =>
      Array.from(datalist.querySelectorAll('forge-option'))
        .filter(option => option.selected)
        .map(option => option.value);

    it('should mark the option that matches the input value as selected', async () => {
      const { input, datalist } = await setup();
      input.value = 'banana';
      await input.updateComplete;
      getControl(input).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      expect(getSelected(datalist)).toEqual(['banana']);
    });

    it('should not mark any option as selected when none match the input value', async () => {
      const { input, datalist } = await setup();
      input.value = 'ban';
      await input.updateComplete;
      getControl(input).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      expect(getSelected(datalist)).toEqual([]);
    });

    it('should update the selected option as the input value changes', async () => {
      const { input, datalist } = await setup();
      await type(input, 'apple');
      await vi.waitFor(() => expect(getSelected(datalist)).toEqual(['apple']));
      await userEvent.keyboard('{Backspace}');
      await vi.waitFor(() => expect(getSelected(datalist)).toEqual([]));
    });

    it('should mark the picked option as selected when the suggestions are opened again', async () => {
      const { input, datalist } = await setup();
      await type(input, 'a');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.click(datalist.querySelector('forge-option[value="banana"]') as HTMLElement);
      await vi.waitFor(() => expect(datalist.open).toBe(false));
      getControl(input).blur();
      getControl(input).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      expect(getSelected(datalist)).toEqual(['banana']);
    });

    it('should not mark an option as selected for a chip input unless multiple is set', async () => {
      const screen = render(html`
        <forge-chip-input label="Fruit" list="fruit" .values=${['apple']}></forge-chip-input>
        <forge-datalist id="fruit">${FRUIT_OPTIONS}</forge-datalist>
      `);
      const input = screen.container.querySelector('forge-chip-input') as SuggestedInput;
      const datalist = screen.container.querySelector('forge-datalist') as DatalistComponent;
      await input.updateComplete;
      (input.shadowRoot?.querySelector('input') as HTMLInputElement).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      expect(getSelected(datalist)).toEqual([]);
    });
  });

  it('should reflect the open state as an attribute', async () => {
    const { input, datalist } = await setup();
    await type(input, 'a');
    await vi.waitFor(() => expect(datalist.hasAttribute('open')).toBe(true));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(datalist.hasAttribute('open')).toBe(false));
  });

  it('should dispatch toggle events when it opens and closes', async () => {
    const { input, datalist } = await setup();
    const states: string[] = [];
    datalist.addEventListener('toggle', evt => states.push((evt as ToggleEvent).newState));
    await type(input, 'a');
    await vi.waitFor(() => expect(states).toEqual(['open']));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(states).toEqual(['open', 'closed']));
  });

  it('should keep focus on the input and not become focusable', async () => {
    const { input, datalist } = await setup();
    expect(datalist.hasAttribute('tabindex')).toBe(false);
    await type(input, 'a');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    expect(input.shadowRoot?.activeElement).toBe(getControl(input));
  });

  it('should not add popup attributes to the input container', async () => {
    const { input, datalist } = await setup();
    await type(input, 'a');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    const container = input.shadowRoot?.querySelector('[part="container"]') as HTMLElement;
    expect(container.hasAttribute('aria-haspopup')).toBe(false);
    expect(container.hasAttribute('aria-expanded')).toBe(false);
  });

  it('should close when escape is pressed', async () => {
    const { input, datalist } = await setup();
    await type(input, 'a');
    await vi.waitFor(() => expect(datalist.open).toBe(true));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(datalist.open).toBe(false));
  });

  it('should not open for a disabled input', async () => {
    const { input, datalist } = await setup();
    input.disabled = true;
    await input.updateComplete;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await datalist.updateComplete;
    expect(datalist.open).toBe(false);
  });

  it('should not submit the form when enter selects an option', async () => {
    const screen = render(html`
      <form>
        <forge-text-input label="Fruit" list="fruit"></forge-text-input>
        <forge-datalist id="fruit">${FRUIT_OPTIONS}</forge-datalist>
      </form>
    `);
    const input = screen.container.querySelector('forge-text-input') as TextInputComponent;
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    screen.container.querySelector('form')?.addEventListener('submit', onSubmit);
    await input.updateComplete;
    await userEvent.click(getControl(input));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await vi.waitFor(() => expect(input.value).toBe('apple'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  describe('accessibility', () => {
    it('should expose the input as a combobox', async () => {
      const { input } = await setup();
      const control = getControl(input);
      expect(control.getAttribute('role')).toBe('combobox');
      expect(control.getAttribute('aria-autocomplete')).toBe('list');
      expect(control.getAttribute('aria-expanded')).toBe('false');
    });

    it('should reflect the open state on the input', async () => {
      const { input, datalist } = await setup();
      await userEvent.click(getControl(input));
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await input.updateComplete;
      expect(getControl(input).getAttribute('aria-expanded')).toBe('true');
    });

    it('should point the input at the active option', async () => {
      const { input, datalist } = await setup();
      await userEvent.click(getControl(input));
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await vi.waitFor(() => {
        const control = getControl(input) as HTMLInputElement & { ariaActiveDescendantElement?: Element | null };
        const active = control.ariaActiveDescendantElement ?? datalist.querySelector(`#${CSS.escape(control.getAttribute('aria-activedescendant') ?? '')}`);
        expect(active?.textContent?.trim()).toBe('Apricot');
      });
    });

    it('should not be a combobox without a datalist', async () => {
      const screen = render(html`<forge-text-input label="Fruit" list="missing"></forge-text-input>`);
      const input = screen.container.querySelector('forge-text-input') as TextInputComponent;
      await input.updateComplete;
      expect(getControl(input).hasAttribute('role')).toBe(false);
    });

    it('should remove the combobox semantics when the list is removed', async () => {
      const { input } = await setup();
      input.list = '';
      await input.updateComplete;
      expect(getControl(input).hasAttribute('role')).toBe(false);
      expect(getControl(input).hasAttribute('aria-expanded')).toBe(false);
    });

    it('should be accessible when open', async () => {
      const { input, datalist } = await setup();
      await userEvent.click(getControl(input));
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await settleAnimations(datalist);
      // Chrome reflects element references as an empty `aria-controls=""` attribute, which axe reports as missing
      await expect(input).toBeAccessible({ rules: { 'aria-required-attr': { enabled: false } } });
    });
  });

  describe('dropdown icon', () => {
    it('should render a dropdown icon when the input has a list', async () => {
      const { input } = await setup();
      expect(getListIcon(input)).not.toBeNull();
    });

    it('should not render a dropdown icon when the input has no list', async () => {
      const { input } = await setup();
      input.list = '';
      await input.updateComplete;
      expect(getListIcon(input)).toBeNull();
    });

    it('should not render a dropdown icon for inputs that do not support a list', async () => {
      const screen = render(html`
        <forge-textarea list="fruit"></forge-textarea>
        <forge-password-input list="fruit"></forge-password-input>
        <forge-file-input list="fruit"></forge-file-input>
      `);
      const inputs = Array.from(screen.container.children) as HTMLElement[];
      await Promise.all(inputs.map(input => (input as TextInputComponent).updateComplete));
      expect(inputs.map(getListIcon)).toEqual([null, null, null]);
    });

    it('should rotate the icon while the list is open', async () => {
      const { input, datalist } = await setup();
      const icon = getListIcon(input) as HTMLElement;
      expect(getComputedStyle(icon).rotate).toBe('none');

      await userEvent.click(getControl(input));
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await vi.waitFor(() => expect(getComputedStyle(icon).rotate).toBe('180deg'));

      await userEvent.keyboard('{Escape}');
      await vi.waitFor(() => expect(getComputedStyle(icon).rotate).toBe('none'));
    });
  });

  describe('optionsCallback', () => {
    it('should generate options from the input value', async () => {
      const { input, datalist } = await setup(html``);
      datalist.optionsCallback = value => [`${value}-1`, { value: `${value}-2`, label: 'Second' }];
      await type(input, 'x');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      expect(getVisibleOptions(datalist)).toEqual(['x-1', 'Second']);
    });

    it('should not filter the generated options', async () => {
      const { input, datalist } = await setup(html``);
      datalist.optionsCallback = () => ['one', 'two'];
      await type(input, 'z');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      expect(getVisibleOptions(datalist)).toEqual(['one', 'two']);
    });

    it('should support async callbacks', async () => {
      const { input, datalist } = await setup(html``);
      datalist.optionsCallback = async value => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return [`${value}!`];
      };
      await type(input, 'hi');
      await vi.waitFor(() => expect(getVisibleOptions(datalist)).toEqual(['hi!']));
    });

    it('should discard results that are superseded by a newer value', async () => {
      const { input, datalist } = await setup(html``);
      datalist.optionsCallback = async value => {
        await new Promise(resolve => setTimeout(resolve, value === 'a' ? 100 : 5));
        return [`result-${value}`];
      };
      await type(input, 'a');
      await userEvent.keyboard('b');
      await vi.waitFor(() => expect(getVisibleOptions(datalist)).toEqual(['result-ab']));
      await new Promise(resolve => setTimeout(resolve, 150));
      expect(getVisibleOptions(datalist)).toEqual(['result-ab']);
    });

    it('should show secondary labels', async () => {
      const { input, datalist } = await setup(html``);
      datalist.optionsCallback = () => [{ value: 'a', secondaryLabel: 'Details' }];
      await type(input, 'a');
      await vi.waitFor(() => expect(datalist.querySelector('[slot="secondary"]')?.textContent).toBe('Details'));
    });

    it('should select a generated option', async () => {
      const { input, datalist } = await setup(html``);
      datalist.optionsCallback = () => [{ value: 'value-1', label: 'Label 1' }];
      await type(input, 'v');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.click(datalist.querySelector('forge-option') as HTMLElement);
      await vi.waitFor(() => expect(input.value).toBe('value-1'));
    });

    it('should hide slotted options', async () => {
      const { input, datalist } = await setup();
      datalist.optionsCallback = () => ['generated'];
      await type(input, 'a');
      await vi.waitFor(() => expect(getVisibleOptions(datalist)).toEqual(['generated']));
    });

    it('should close when the callback returns nothing', async () => {
      const { input, datalist } = await setup(html``);
      datalist.optionsCallback = () => [];
      await type(input, 'a');
      await input.updateComplete;
      expect(datalist.open).toBe(false);
    });

    it('should close when the callback rejects', async () => {
      const { input, datalist } = await setup(html``);
      datalist.optionsCallback = () => Promise.reject(new Error('failed'));
      await type(input, 'a');
      await input.updateComplete;
      expect(datalist.open).toBe(false);
    });
  });

  describe('exclusive', () => {
    const setupExclusive = async (options = FRUIT_OPTIONS): ReturnType<typeof setup> => {
      const result = await setup(options);
      result.datalist.exclusive = true;
      await result.datalist.updateComplete;
      return result;
    };

    it('should reflect the exclusive attribute', async () => {
      const { datalist } = await setupExclusive();
      expect(datalist.hasAttribute('exclusive')).toBe(true);
    });

    it('should activate the first option when it opens', async () => {
      const { input, datalist } = await setupExclusive();
      getControl(input).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(input.value).toBe('apple'));
    });

    it('should activate the first matching option as the user types', async () => {
      const { input, datalist } = await setupExclusive();
      await type(input, 'ban');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(input.value).toBe('banana'));
    });

    it('should not activate an option when it opens if not exclusive', async () => {
      const { input, datalist } = await setup();
      getControl(input).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.keyboard('{Enter}');
      expect(input.value).toBe('');
    });

    it('should clear a value that matches no option when the input loses focus', async () => {
      const { input } = await setupExclusive();
      await type(input, 'zzz');
      await userEvent.tab();
      await vi.waitFor(() => expect(input.value).toBe(''));
    });

    it('should dispatch input and change events when it clears the value', async () => {
      const { input } = await setupExclusive();
      await type(input, 'zzz');
      const onInput = vi.fn();
      const onChange = vi.fn();
      input.addEventListener('input', onInput);
      input.addEventListener('change', onChange);
      await userEvent.tab();
      await vi.waitFor(() => expect(input.value).toBe(''));
      expect(onInput).toHaveBeenCalledOnce();
      expect(onChange).toHaveBeenCalled();
    });

    it('should clear a value that matches no option when enter is pressed', async () => {
      const { input } = await setupExclusive();
      await type(input, 'zzz');
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(input.value).toBe(''));
    });

    it('should keep a value that matches an option when the input loses focus', async () => {
      const { input } = await setupExclusive();
      await type(input, 'banana');
      await userEvent.tab();
      await vi.waitFor(() => expect(input.value).toBe('banana'));
    });

    it('should clear a value that matches a disabled option', async () => {
      const { input } = await setupExclusive();
      await type(input, 'cherry');
      await userEvent.tab();
      await vi.waitFor(() => expect(input.value).toBe(''));
    });

    it('should not clear a value that matches no option if not exclusive', async () => {
      const { input } = await setup();
      await type(input, 'zzz');
      await userEvent.tab();
      expect(input.value).toBe('zzz');
    });

    it('should accept a value that is returned by the options callback', async () => {
      const { input, datalist } = await setupExclusive(html``);
      datalist.optionsCallback = async value => [value, `${value}-2`];
      await type(input, 'abc');
      await userEvent.tab();
      await vi.waitFor(() => expect(datalist.open).toBe(false));
      expect(input.value).toBe('abc');
    });

    it('should clear a value that the options callback does not return', async () => {
      const { input, datalist } = await setupExclusive(html``);
      datalist.optionsCallback = async value => [`${value}-2`];
      await type(input, 'abc');
      await userEvent.tab();
      await vi.waitFor(() => expect(input.value).toBe(''));
    });
  });

  describe('nonNarrowing', () => {
    const setupNonNarrowing = async (options = FRUIT_OPTIONS): ReturnType<typeof setup> => {
      const result = await setup(options);
      result.datalist.nonNarrowing = true;
      await result.datalist.updateComplete;
      return result;
    };

    it('should reflect the non-narrowing attribute', async () => {
      const { datalist } = await setupNonNarrowing();
      expect(datalist.hasAttribute('non-narrowing')).toBe(true);
    });

    it('should not filter out options as the user types', async () => {
      const { input, datalist } = await setupNonNarrowing();
      await type(input, 'ban');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      expect(getVisibleOptions(datalist)).toEqual(['Apple', 'Apricot', 'Banana', 'Cherry']);
    });

    it('should keep the options visible when typed text matches no option', async () => {
      const { input, datalist } = await setupNonNarrowing();
      await type(input, 'zzz');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      expect(getVisibleOptions(datalist)).toEqual(['Apple', 'Apricot', 'Banana', 'Cherry']);
    });

    it('should activate the first option that starts with the typed text', async () => {
      const { input, datalist } = await setupNonNarrowing();
      await type(input, 'ap');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(input.value).toBe('apple'));
    });

    it('should move the active option as the typed text changes', async () => {
      const { input, datalist } = await setupNonNarrowing();
      await type(input, 'apr');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(input.value).toBe('apricot'));
    });

    it('should not match an option that only contains the typed text', async () => {
      const { input, datalist } = await setupNonNarrowing();
      await type(input, 'nan');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.keyboard('{Enter}');
      expect(input.value).toBe('nan');
    });

    it('should not activate a disabled option', async () => {
      const { input, datalist } = await setupNonNarrowing();
      await type(input, 'che');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.keyboard('{Enter}');
      expect(input.value).toBe('che');
    });

    it('should not activate an option when it opens without typing', async () => {
      const { input, datalist } = await setupNonNarrowing();
      getControl(input).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      await userEvent.keyboard('{Enter}');
      expect(input.value).toBe('');
    });

    it('should still filter the options when it is not set', async () => {
      const { input, datalist } = await setup();
      await type(input, 'ban');
      await vi.waitFor(() => expect(getVisibleOptions(datalist)).toEqual(['Banana']));
    });
  });

  it('should be shared by multiple inputs', async () => {
    const screen = render(html`
      <forge-text-input id="one" label="One" list="fruit"></forge-text-input>
      <forge-text-input id="two" label="Two" list="fruit"></forge-text-input>
      <forge-datalist id="fruit">${FRUIT_OPTIONS}</forge-datalist>
    `);
    const [one, two] = Array.from(screen.container.querySelectorAll<TextInputComponent>('forge-text-input'));
    const datalist = screen.container.querySelector('forge-datalist') as DatalistComponent;
    await one.updateComplete;
    await two.updateComplete;
    await userEvent.click(getControl(two));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await vi.waitFor(() => expect(two.value).toBe('apple'));
    expect(one.value).toBe('');
    expect(datalist.open).toBe(false);
  });

  it('should associate with a datalist that is added after the input', async () => {
    const screen = render(
      html`<forge-text-input label="Fruit" list="late"></forge-text-input>
        <div id="host"></div>`
    );
    const input = screen.container.querySelector('forge-text-input') as TextInputComponent;
    await input.updateComplete;
    const datalist = document.createElement('forge-datalist') as DatalistComponent;
    datalist.id = 'late';
    datalist.innerHTML = '<forge-option value="a">A</forge-option>';
    screen.container.append(datalist);
    await vi.waitFor(() => expect(getControl(input).getAttribute('role')).toBe('combobox'));
  });

  describe('supported inputs', () => {
    const SIMPLE_OPTIONS = html`
      <forge-option value="01/02/2026">One</forge-option>
      <forge-option value="two">Two</forge-option>
    `;

    const setupInput = async (tag: string, options = SIMPLE_OPTIONS, children = html``): Promise<{ input: SuggestedInput; datalist: DatalistComponent }> => {
      const tagName = unsafeStatic(tag);
      const screen = render(staticHtml`
        <${tagName} label="Field" list="list">${children}</${tagName}>
        <forge-datalist id="list">${options}</forge-datalist>
      `);
      const input = screen.container.querySelector(tag) as SuggestedInput;
      const datalist = screen.container.querySelector('forge-datalist') as DatalistComponent;
      await input.updateComplete;
      await datalist.updateComplete;
      return { input, datalist };
    };

    const focusControl = (input: HTMLElement): HTMLInputElement => {
      const control = input.shadowRoot?.querySelector('input') as HTMLInputElement;
      control.focus();
      return control;
    };

    it.each(['forge-number-input', 'forge-date-input', 'forge-time-input', 'forge-datetime-input', 'forge-color-input', 'forge-chip-input'])(
      'should render the dropdown icon and open when %s is focused',
      async tag => {
        const { input, datalist } = await setupInput(tag);
        expect(getListIcon(input)).not.toBeNull();
        focusControl(input);
        await vi.waitFor(() => expect(datalist.open).toBe(true));
      }
    );

    it.each(['forge-number-input', 'forge-date-input', 'forge-time-input', 'forge-datetime-input', 'forge-color-input'])(
      'should set the value of %s when an option is clicked',
      async tag => {
        const { input, datalist } = await setupInput(tag, html`<forge-option value="1">One</forge-option>`);
        focusControl(input);
        await vi.waitFor(() => expect(datalist.open).toBe(true));
        (datalist.querySelector('forge-option') as HTMLElement).click();
        await vi.waitFor(() => expect(input.value).toBe('1'));
        expect(datalist.open).toBe(false);
      }
    );

    it('should open the datalist instead of the picker when the arrow down key is pressed', async () => {
      const { input, datalist } = await setupInput('forge-date-input', SIMPLE_OPTIONS, html`<forge-calendar slot="picker"></forge-calendar>`);
      const popover = input.shadowRoot?.querySelector('forge-popover') as HTMLElement & { open: boolean };
      await userEvent.click(focusControl(input));
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      expect(popover.open).toBe(false);
    });

    it('should not reopen the datalist when focus moves into the picker', async () => {
      const { input, datalist } = await setupInput('forge-date-input', SIMPLE_OPTIONS, html`<forge-calendar slot="picker"></forge-calendar>`);
      focusControl(input);
      await vi.waitFor(() => expect(datalist.open).toBe(true));
      (input as unknown as { showPicker(): void }).showPicker();
      await vi.waitFor(() => expect(datalist.open).toBe(false));
      await new Promise(resolve => setTimeout(resolve, 50));
      expect(datalist.open).toBe(false);
    });

    describe('chip input', () => {
      type ChipInput = SuggestedInput & { values: string[] };

      it('should add a chip when an option is clicked', async () => {
        const { input, datalist } = await setupInput('forge-chip-input', html`<forge-option value="apple">Apple</forge-option>`);
        focusControl(input);
        await vi.waitFor(() => expect(datalist.open).toBe(true));
        (datalist.querySelector('forge-option') as HTMLElement).click();
        await vi.waitFor(() => expect((input as ChipInput).values).toEqual(['apple']));
        expect((input as ChipInput).value).toBe('');
      });

      it('should add a single chip when an active option is selected with the enter key', async () => {
        const { input, datalist } = await setupInput('forge-chip-input', html`<forge-option value="apple">Apple</forge-option>`);
        await userEvent.click(focusControl(input));
        await userEvent.keyboard('app{ArrowDown}{Enter}');
        await vi.waitFor(() => expect((input as ChipInput).values).toEqual(['apple']));
        expect(datalist.open).toBe(false);
      });

      it('should keep the typed text as a chip when no option is active', async () => {
        const { input } = await setupInput('forge-chip-input', html`<forge-option value="apple">Apple</forge-option>`);
        await userEvent.click(focusControl(input));
        await userEvent.keyboard('app{Enter}');
        await vi.waitFor(() => expect((input as ChipInput).values).toEqual(['app']));
      });
    });
  });

  describe('multiple', () => {
    const setupMultiple = async (
      attributes = ''
    ): Promise<{
      input: HTMLElement & { values: string[]; updateComplete: Promise<boolean>; checkValidity: () => boolean; validationMessage: string };
      datalist: DatalistComponent;
    }> => {
      const screen = render(
        staticHtml`<forge-chip-input label="Fruit" list="fruit"></forge-chip-input><forge-datalist id="fruit" multiple ${unsafeStatic(attributes)}>
          <forge-option value="apple">Apple</forge-option>
          <forge-option value="apricot">Apricot</forge-option>
          <forge-option value="banana">Banana</forge-option>
        </forge-datalist>`
      );
      const input = screen.container.querySelector('forge-chip-input') as never;
      const datalist = screen.container.querySelector('forge-datalist') as DatalistComponent;
      await (input as { updateComplete: Promise<boolean> }).updateComplete;
      await datalist.updateComplete;
      return { input, datalist };
    };

    const openList = async (input: HTMLElement, datalist: DatalistComponent): Promise<void> => {
      (input.shadowRoot?.querySelector('input') as HTMLInputElement).focus();
      await vi.waitFor(() => expect(datalist.open).toBe(true));
    };

    const getOptionByValue = (datalist: DatalistComponent, value: string): HTMLElement & { selected: boolean } =>
      datalist.querySelector(`forge-option[value="${value}"]`) as never;

    it('should default multiple, min, and max', async () => {
      const { datalist } = await setup();
      expect(datalist.multiple).toBe(false);
      expect(datalist.min).toBeNull();
      expect(datalist.max).toBeNull();
    });

    it('should keep the suggestions open and add a chip when an option is picked', async () => {
      const { input, datalist } = await setupMultiple();
      await openList(input, datalist);
      await userEvent.click(getOptionByValue(datalist, 'apple'));
      expect(input.values).toEqual(['apple']);
      expect(datalist.open).toBe(true);
    });

    it('should mark picked options as selected', async () => {
      const { input, datalist } = await setupMultiple();
      await openList(input, datalist);
      await userEvent.click(getOptionByValue(datalist, 'apple'));
      await userEvent.click(getOptionByValue(datalist, 'banana'));
      expect(input.values).toEqual(['apple', 'banana']);
      expect(getOptionByValue(datalist, 'apple').selected).toBe(true);
      expect(getOptionByValue(datalist, 'apricot').selected).toBe(false);
      expect(getOptionByValue(datalist, 'banana').selected).toBe(true);
    });

    it('should remove the chip when a selected option is picked again', async () => {
      const { input, datalist } = await setupMultiple();
      await openList(input, datalist);
      await userEvent.click(getOptionByValue(datalist, 'apple'));
      await userEvent.click(getOptionByValue(datalist, 'apple'));
      expect(input.values).toEqual([]);
      expect(getOptionByValue(datalist, 'apple').selected).toBe(false);
    });

    it('should show every option again after one is picked', async () => {
      const { input, datalist } = await setupMultiple();
      await openList(input, datalist);
      await userEvent.keyboard('ban');
      await vi.waitFor(() => expect(Array.from(datalist.querySelectorAll('forge-option')).filter(o => !o.hidden)).toHaveLength(1));
      await userEvent.click(getOptionByValue(datalist, 'banana'));
      expect(Array.from(datalist.querySelectorAll('forge-option')).filter(o => !o.hidden)).toHaveLength(3);
    });

    it('should not pick more options than max', async () => {
      const { input, datalist } = await setupMultiple('max="2"');
      await openList(input, datalist);
      await userEvent.click(getOptionByValue(datalist, 'apple'));
      await userEvent.click(getOptionByValue(datalist, 'apricot'));
      await userEvent.click(getOptionByValue(datalist, 'banana'));
      expect(input.values).toEqual(['apple', 'apricot']);
    });

    it('should still deselect an option when max is reached', async () => {
      const { input, datalist } = await setupMultiple('max="1"');
      await openList(input, datalist);
      await userEvent.click(getOptionByValue(datalist, 'apple'));
      await userEvent.click(getOptionByValue(datalist, 'apple'));
      expect(input.values).toEqual([]);
    });

    it('should make the input invalid with fewer chips than min', async () => {
      const { input, datalist } = await setupMultiple('min="2"');
      input.values = ['apple'];
      await input.updateComplete;
      expect(input.checkValidity()).toBe(false);
      expect(input.validationMessage).toBe('Add at least 2 items.');
      input.values = ['apple', 'banana'];
      await input.updateComplete;
      expect(input.checkValidity()).toBe(true);
      expect(datalist.min).toBe(2);
    });

    it('should make the input invalid with more chips than max', async () => {
      const { input } = await setupMultiple('max="1"');
      input.values = ['apple', 'banana'];
      await input.updateComplete;
      expect(input.checkValidity()).toBe(false);
      expect(input.validationMessage).toBe('Add no more than 1 item.');
    });

    it('should not apply min and max without multiple', async () => {
      const screen = render(html`<forge-chip-input list="fruit"></forge-chip-input><forge-datalist id="fruit" min="2" max="1"></forge-datalist>`);
      const input = screen.container.querySelector('forge-chip-input') as unknown as {
        values: string[];
        updateComplete: Promise<boolean>;
        checkValidity: () => boolean;
      };
      input.values = ['apple', 'banana', 'cherry'];
      await input.updateComplete;
      expect(input.checkValidity()).toBe(true);
    });

    it('should re-evaluate the input when max changes', async () => {
      const { input, datalist } = await setupMultiple('max="1"');
      input.values = ['apple', 'banana'];
      await input.updateComplete;
      expect(input.checkValidity()).toBe(false);
      datalist.max = 2;
      await datalist.updateComplete;
      await input.updateComplete;
      expect(input.checkValidity()).toBe(true);
    });

    it('should replace the selection state when multiple is turned off', async () => {
      const { input, datalist } = await setupMultiple();
      await openList(input, datalist);
      await userEvent.click(getOptionByValue(datalist, 'apple'));
      datalist.multiple = false;
      await datalist.updateComplete;
      expect(getOptionByValue(datalist, 'apple').selected).toBe(false);
    });
  });
});
