import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-lit';
import type { SelectInputComponent } from './select-input.js';

import './select-input.js';

const FRUIT_OPTIONS = html`
  <forge-option value="apple">Apple</forge-option>
  <forge-option value="apricot">Apricot</forge-option>
  <forge-option value="banana">Banana</forge-option>
  <forge-option value="cherry" disabled>Cherry</forge-option>
  <forge-divider></forge-divider>
  <forge-option-group>
    <div slot="label">Citrus</div>
    <forge-option value="lemon">Lemon</forge-option>
    <forge-option value="orange">Orange</forge-option>
  </forge-option-group>
`;

const setup = async (attributes: Record<string, string> = {}): Promise<{ screen: ReturnType<typeof render>; el: SelectInputComponent }> => {
  const screen = render(html`
    <form>
      <forge-select-input
        label="Fruit"
        name="fruit"
        placeholder=${attributes.placeholder ?? 'Choose'}
        value=${attributes.value ?? ''}
        ?required=${'required' in attributes}
        ?disabled=${'disabled' in attributes}
        ?readonly=${'readonly' in attributes}
        ?multiple=${'multiple' in attributes}>
        ${FRUIT_OPTIONS}
      </forge-select-input>
    </form>
  `);
  const el = screen.container.querySelector('forge-select-input') as SelectInputComponent;
  await el.updateComplete;
  return { screen, el };
};

const getControl = (el: SelectInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getOption = (el: SelectInputComponent, value: string): HTMLElement => el.querySelector(`forge-option[value="${value}"]`) as HTMLElement;
const getActiveOption = (el: SelectInputComponent): HTMLElement | null =>
  Array.from(el.querySelectorAll<HTMLElement>('forge-option')).find(option => option.matches(':state(focus-visible)')) ?? null;
const openWithClick = async (el: SelectInputComponent): Promise<void> => {
  await userEvent.click(getControl(el));
  await vi.waitFor(() => expect(el.open).toBe(true));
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

describe('SelectInput', () => {
  it('should size the options to match the size of the input', async () => {
    const { el } = await setup();
    el.size = 'large';
    await el.updateComplete;
    const option = getOption(el, 'apple') as HTMLElement & { size: string };
    await vi.waitFor(() => expect(option.size).toBe('large'));
  });

  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-select-input') as SelectInputComponent;
    expect(el.value).toBe('');
    expect(el.open).toBe(false);
    expect(el.selectedOption).toBeNull();
  });

  it('should associate the label with the control', async () => {
    const { screen } = await setup();
    await expect.element(screen.getByRole('combobox', { name: 'Fruit' })).toBeInTheDocument();
  });

  describe('value', () => {
    it('should show the text of the option that matches the value', async () => {
      const { el } = await setup({ value: 'banana' });
      expect(getControl(el).value).toBe('Banana');
      expect(el.selectedOption).toBe(getOption(el, 'banana'));
    });

    it('should show the placeholder when no option matches the value', async () => {
      const { el } = await setup({ value: 'missing' });
      expect(getControl(el).value).toBe('');
      expect(getControl(el).placeholder).toBe('Choose');
      expect(el.selectedOption).toBeNull();
    });

    it('should update the displayed text when the value changes', async () => {
      const { el } = await setup();
      el.value = 'lemon';
      await el.updateComplete;
      expect(getControl(el).value).toBe('Lemon');
    });

    it('should mark only the matching option as selected', async () => {
      const { el } = await setup({ value: 'apricot' });
      expect((getOption(el, 'apricot') as HTMLElement & { selected: boolean }).selected).toBe(true);
      expect((getOption(el, 'apple') as HTMLElement & { selected: boolean }).selected).toBe(false);
    });

    it('should use the text of an option without a value', async () => {
      const screen = render(html`
        <forge-select-input label="Size" value="Large">
          <forge-option>Small</forge-option>
          <forge-option>Large</forge-option>
        </forge-select-input>
      `);
      const el = screen.container.querySelector('forge-select-input') as SelectInputComponent;
      await el.updateComplete;
      expect(getControl(el).value).toBe('Large');
    });

    it('should select an option that is added after the value was set', async () => {
      const { el } = await setup({ value: 'plum' });
      const option = document.createElement('forge-option');
      option.setAttribute('value', 'plum');
      option.textContent = 'Plum';
      el.append(option);
      await vi.waitFor(() => expect(getControl(el).value).toBe('Plum'));
    });

    it('should submit the selected value with the form', async () => {
      const { screen } = await setup({ value: 'banana' });
      const form = screen.container.querySelector('form') as HTMLFormElement;
      expect(new FormData(form).get('fruit')).toBe('banana');
    });

    it('should not submit a value when no option is selected', async () => {
      const { screen } = await setup();
      const form = screen.container.querySelector('form') as HTMLFormElement;
      expect(new FormData(form).has('fruit')).toBe(false);
    });

    it('should restore the default value when the form is reset', async () => {
      const { screen, el } = await setup({ value: 'apple' });
      el.value = 'banana';
      await el.updateComplete;
      (screen.container.querySelector('form') as HTMLFormElement).reset();
      await el.updateComplete;
      expect(el.value).toBe('apple');
      expect(getControl(el).value).toBe('Apple');
    });
  });

  describe('opening', () => {
    it('should be closed by default', async () => {
      const { el } = await setup();
      expect(el.open).toBe(false);
      expect(getControl(el).getAttribute('aria-expanded')).toBe('false');
    });

    it('should open when clicked', async () => {
      const { el } = await setup();
      await openWithClick(el);
      expect(getControl(el).getAttribute('aria-expanded')).toBe('true');
    });

    it('should close when clicked again', async () => {
      const { el } = await setup();
      await openWithClick(el);
      await userEvent.click(getControl(el));
      await vi.waitFor(() => expect(el.open).toBe(false));
    });

    it.each(['{ArrowDown}', '{ArrowUp}', '{Enter}', ' '])('should open when %s is pressed', async key => {
      const { el } = await setup();
      getControl(el).focus();
      await userEvent.keyboard(key);
      await vi.waitFor(() => expect(el.open).toBe(true));
    });

    it('should make the selected option active when it opens', async () => {
      const { el } = await setup({ value: 'banana' });
      await openWithClick(el);
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'banana')));
    });

    it('should make the first enabled option active when nothing is selected', async () => {
      const { el } = await setup();
      await openWithClick(el);
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'apple')));
    });

    it('should not open when disabled', async () => {
      const { el } = await setup({ disabled: '' });
      await userEvent.click(el, { force: true });
      expect(el.open).toBe(false);
    });

    it('should not open when read only', async () => {
      const { el } = await setup({ readonly: '', value: 'apple' });
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      expect(el.open).toBe(false);
    });

    it('should not open when there are no options', async () => {
      const screen = render(html`<forge-select-input label="Empty"></forge-select-input>`);
      const el = screen.container.querySelector('forge-select-input') as SelectInputComponent;
      await el.updateComplete;
      await userEvent.click(getControl(el));
      expect(el.open).toBe(false);
    });

    it('should close when focus leaves the input', async () => {
      const { el } = await setup();
      await openWithClick(el);
      getControl(el).blur();
      await vi.waitFor(() => expect(el.open).toBe(false));
    });

    it('should be accessible when open', async () => {
      const { el } = await setup({ value: 'apple' });
      await openWithClick(el);
      await settleAnimations(el.shadowRoot?.querySelector('forge-popover') ?? null, ...Array.from(el.querySelectorAll('forge-option')));
      await expect(el).toBeAccessible({ rules: { 'aria-required-attr': { enabled: false } } });
    });
  });

  describe('selecting with the mouse', () => {
    it('should select an option when it is clicked', async () => {
      const { el } = await setup();
      await openWithClick(el);
      await userEvent.click(getOption(el, 'banana'));
      expect(el.value).toBe('banana');
      expect(getControl(el).value).toBe('Banana');
      await vi.waitFor(() => expect(el.open).toBe(false));
    });

    it('should select an option inside of a group', async () => {
      const { el } = await setup();
      await openWithClick(el);
      await userEvent.click(getOption(el, 'lemon'));
      expect(el.value).toBe('lemon');
    });

    it('should not select a disabled option', async () => {
      const { el } = await setup({ value: 'apple' });
      await openWithClick(el);
      await userEvent.click(getOption(el, 'cherry'), { force: true });
      expect(el.value).toBe('apple');
    });

    it('should dispatch input and change events when the value changes', async () => {
      const { el } = await setup();
      const onInput = vi.fn();
      const onChange = vi.fn();
      el.addEventListener('input', onInput);
      el.addEventListener('change', onChange);
      await openWithClick(el);
      await userEvent.click(getOption(el, 'apricot'));
      expect(onInput).toHaveBeenCalledOnce();
      expect(onChange).toHaveBeenCalledOnce();
    });

    it('should not dispatch events when the selected option is chosen again', async () => {
      const { el } = await setup({ value: 'apple' });
      const onChange = vi.fn();
      el.addEventListener('change', onChange);
      await openWithClick(el);
      await userEvent.click(getOption(el, 'apple'));
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should not dispatch events when the value is set programmatically', async () => {
      const { el } = await setup();
      const onChange = vi.fn();
      el.addEventListener('change', onChange);
      el.value = 'banana';
      await el.updateComplete;
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('keyboard', () => {
    const openWithKeyboard = async (el: SelectInputComponent): Promise<void> => {
      getControl(el).focus();
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(el.open).toBe(true));
    };

    it('should move the active option with the arrow keys and skip disabled options', async () => {
      const { el } = await setup({ value: 'banana' });
      await openWithKeyboard(el);
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'lemon')));
      await userEvent.keyboard('{ArrowUp}');
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'banana')));
    });

    it('should wrap the active option around the ends of the list', async () => {
      const { el } = await setup();
      await openWithKeyboard(el);
      await userEvent.keyboard('{ArrowUp}');
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'orange')));
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'apple')));
    });

    it('should move to the first and last options with Home and End', async () => {
      const { el } = await setup({ value: 'banana' });
      await openWithKeyboard(el);
      await userEvent.keyboard('{End}');
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'orange')));
      await userEvent.keyboard('{Home}');
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'apple')));
    });

    it('should expose the active option to assistive technology', async () => {
      const { el } = await setup({ value: 'banana' });
      await openWithKeyboard(el);
      await vi.waitFor(() => expect(getControl(el).ariaActiveDescendantElement).toBe(getOption(el, 'banana')));
    });

    it('should select the active option when Enter is pressed', async () => {
      const { el } = await setup();
      await openWithKeyboard(el);
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(el.value).toBe('apricot');
      await vi.waitFor(() => expect(el.open).toBe(false));
    });

    it('should select the active option when Space is pressed', async () => {
      const { el } = await setup();
      await openWithKeyboard(el);
      await userEvent.keyboard('{ArrowDown} ');
      expect(el.value).toBe('apricot');
    });

    it('should select the active option when Tab is pressed', async () => {
      const { el } = await setup();
      await openWithKeyboard(el);
      await userEvent.keyboard('{ArrowDown}{Tab}');
      expect(el.value).toBe('apricot');
      await vi.waitFor(() => expect(el.open).toBe(false));
    });

    it('should close without changing the value when Escape is pressed', async () => {
      const { el } = await setup({ value: 'apple' });
      await openWithKeyboard(el);
      await userEvent.keyboard('{ArrowDown}{Escape}');
      await vi.waitFor(() => expect(el.open).toBe(false));
      expect(el.value).toBe('apple');
    });

    it('should keep focus on the input after selecting', async () => {
      const { el } = await setup();
      await openWithKeyboard(el);
      await userEvent.keyboard('{Enter}');
      expect(el.shadowRoot?.activeElement).toBe(getControl(el));
    });

    it('should not let the user type text into the input', async () => {
      const { el } = await setup({ value: 'apple' });
      getControl(el).focus();
      await userEvent.keyboard('{Control>}{/Control}');
      const source = document.createElement('input');
      source.value = 'pasted';
      document.body.append(source);
      source.focus();
      source.select();
      await userEvent.copy();
      source.remove();
      getControl(el).focus();
      await userEvent.paste();
      expect(getControl(el).value).toBe('Apple');
    });
  });

  describe('type-ahead', () => {
    it('should open and move the active option to the first option that starts with the typed text', async () => {
      const { el } = await setup();
      getControl(el).focus();
      await userEvent.keyboard('ban');
      await vi.waitFor(() => expect(el.open).toBe(true));
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'banana')));
    });

    it('should cycle through options that share a first letter when a letter is repeated', async () => {
      const { el } = await setup();
      getControl(el).focus();
      await userEvent.keyboard('a');
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'apple')));
      await userEvent.keyboard('a');
      await vi.waitFor(() => expect(getActiveOption(el)).toBe(getOption(el, 'apricot')));
    });

    it('should skip disabled options', async () => {
      const { el } = await setup();
      getControl(el).focus();
      await userEvent.keyboard('che');
      await vi.waitFor(() => expect(el.open).toBe(true));
      expect(getActiveOption(el)).not.toBe(getOption(el, 'cherry'));
    });

    it('should select the matched option when Enter is pressed', async () => {
      const { el } = await setup();
      getControl(el).focus();
      await userEvent.keyboard('lem{Enter}');
      expect(el.value).toBe('lemon');
    });
  });

  describe('validation', () => {
    it('should be invalid when required and nothing is selected', async () => {
      const { el } = await setup({ required: '' });
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
    });

    it('should be valid when required and an option is selected', async () => {
      const { el } = await setup({ required: '', value: 'apple' });
      expect(el.checkValidity()).toBe(true);
    });

    it('should become valid when the user selects an option', async () => {
      const { el } = await setup({ required: '' });
      await openWithClick(el);
      await userEvent.click(getOption(el, 'apple'));
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should show the validation message after the input loses focus', async () => {
      const { el } = await setup({ required: '' });
      getControl(el).focus();
      getControl(el).blur();
      await vi.waitFor(() => expect(el.shadowRoot?.querySelector('.support-text.invalid')).not.toBeNull());
    });

    it('should not be validated when read only', async () => {
      const { el } = await setup({ required: '', readonly: '' });
      expect(el.checkValidity()).toBe(true);
    });
  });
  describe('multiple', () => {
    const setupMultiple = async (attributes: Record<string, string> = {}): Promise<{ el: SelectInputComponent }> => {
      const { el } = await setup(attributes);
      el.multiple = true;
      await el.updateComplete;
      return { el };
    };

    it('should default to a single selection', async () => {
      const { el } = await setup();
      expect(el.multiple).toBe(false);
      expect(el.values).toEqual([]);
    });

    it('should show the text of every selected option', async () => {
      const { el } = await setupMultiple();
      el.values = ['banana', 'apple'];
      await el.updateComplete;
      expect(getControl(el).value).toBe('Apple, Banana');
    });

    it('should mirror the first selected value in value', async () => {
      const { el } = await setupMultiple();
      el.values = ['banana', 'apple'];
      await el.updateComplete;
      expect(el.value).toBe('banana');
    });

    it('should select the option that matches value when multiple is turned on', async () => {
      const { el } = await setup({ value: 'apple' });
      el.multiple = true;
      await el.updateComplete;
      expect(el.values).toEqual(['apple']);
    });

    it('should select the option that matches value when value is set', async () => {
      const { el } = await setupMultiple();
      el.value = 'banana';
      await el.updateComplete;
      expect(el.values).toEqual(['banana']);
      expect(el.selectedOptions).toEqual([getOption(el, 'banana')]);
    });

    it('should mark every selected option as selected', async () => {
      const { el } = await setupMultiple();
      el.values = ['apple', 'lemon'];
      await el.updateComplete;
      expect(el.selectedOptions).toEqual([getOption(el, 'apple'), getOption(el, 'lemon')]);
      expect((getOption(el, 'apple') as HTMLElement & { selected: boolean }).selected).toBe(true);
      expect((getOption(el, 'banana') as HTMLElement & { selected: boolean }).selected).toBe(false);
    });

    it('should expose a multiselectable listbox', async () => {
      const { el } = await setupMultiple();
      expect(el.shadowRoot?.querySelector('[role="listbox"]')?.getAttribute('aria-multiselectable')).toBe('true');
    });

    it('should show checkboxes on the options', async () => {
      const { el } = await setupMultiple();
      await vi.waitFor(() => expect(getOption(el, 'apple').shadowRoot?.querySelector('.checkbox')).not.toBeNull());
    });

    it('should keep the list open and toggle options when they are clicked', async () => {
      const { el } = await setupMultiple();
      await openWithClick(el);
      await userEvent.click(getOption(el, 'banana'));
      await userEvent.click(getOption(el, 'apple'));
      await el.updateComplete;
      expect(el.open).toBe(true);
      expect(el.values).toEqual(['apple', 'banana']);
      await userEvent.click(getOption(el, 'banana'));
      await el.updateComplete;
      expect(el.values).toEqual(['apple']);
    });

    it('should dispatch input and change events each time an option is toggled', async () => {
      const { el } = await setupMultiple();
      const onInput = vi.fn();
      const onChange = vi.fn();
      el.addEventListener('input', onInput);
      el.addEventListener('change', onChange);
      await openWithClick(el);
      await userEvent.click(getOption(el, 'apple'));
      await userEvent.click(getOption(el, 'apple'));
      expect(onInput).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenCalledTimes(2);
    });

    it('should not toggle a disabled option', async () => {
      const { el } = await setupMultiple();
      await openWithClick(el);
      await userEvent.click(getOption(el, 'cherry'), { force: true });
      expect(el.values).toEqual([]);
    });

    it('should toggle the active option with Enter and Space and stay open', async () => {
      const { el } = await setupMultiple();
      await openWithClick(el);
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard(' ');
      await el.updateComplete;
      expect(el.open).toBe(true);
      expect(el.values).toEqual(['apple', 'apricot']);
      await userEvent.keyboard('{Enter}');
      await el.updateComplete;
      expect(el.values).toEqual(['apple']);
    });

    it('should close without changing the selection when Tab is pressed', async () => {
      const { el } = await setupMultiple();
      await openWithClick(el);
      await userEvent.keyboard('{Tab}');
      await el.updateComplete;
      expect(el.open).toBe(false);
      expect(el.values).toEqual([]);
    });

    it('should make the first selected option active when it opens', async () => {
      const { el } = await setupMultiple();
      el.values = ['banana', 'lemon'];
      await el.updateComplete;
      await openWithClick(el);
      expect(getActiveOption(el)).toBe(getOption(el, 'banana'));
    });

    it('should submit every selected value with the form', async () => {
      const { el } = await setupMultiple();
      el.values = ['lemon', 'apple'];
      await el.updateComplete;
      const data = new FormData(el.closest('form') as HTMLFormElement);
      expect(data.getAll('fruit')).toEqual(['apple', 'lemon']);
    });

    it('should not submit a value when nothing is selected', async () => {
      const { el } = await setupMultiple();
      expect(new FormData(el.closest('form') as HTMLFormElement).has('fruit')).toBe(false);
    });

    it('should be invalid when required and nothing is selected, and valid once something is', async () => {
      const { el } = await setupMultiple({ required: '' });
      expect(el.checkValidity()).toBe(false);
      el.values = ['apple', 'banana'];
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should restore the initial values when the form is reset', async () => {
      const { el } = await setup({ value: 'apple', multiple: '' });
      await openWithClick(el);
      await userEvent.click(getOption(el, 'banana'));
      await el.updateComplete;
      expect(el.values).toEqual(['apple', 'banana']);
      (el.closest('form') as HTMLFormElement).reset();
      await el.updateComplete;
      expect(el.values).toEqual(['apple']);
    });

    it('should be accessible when open', async () => {
      const { el } = await setupMultiple();
      await openWithClick(el);
      await settleAnimations(el.shadowRoot?.querySelector('forge-popover') ?? null, ...Array.from(el.querySelectorAll('forge-option')));
      await expect(el).toBeAccessible();
    });
  });

  describe('min and max', () => {
    const setupMultiple = async (attributes: Record<string, string> = {}): Promise<{ el: SelectInputComponent }> => {
      const { el } = await setup({ ...attributes, multiple: '' });
      return { el };
    };

    it('should default min and max to null', async () => {
      const { el } = await setup();
      expect(el.min).toBeNull();
      expect(el.max).toBeNull();
    });

    it('should be invalid when fewer options than min are selected', async () => {
      const { el } = await setupMultiple();
      el.min = 2;
      el.values = ['apple'];
      await el.updateComplete;
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Select at least 2 options.');
    });

    it('should be valid once min options are selected', async () => {
      const { el } = await setupMultiple();
      el.min = 2;
      el.values = ['apple', 'banana'];
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should not require a selection just because of min', async () => {
      const { el } = await setupMultiple();
      el.min = 2;
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should still require a selection when required and min are set', async () => {
      const { el } = await setupMultiple({ required: '' });
      el.min = 2;
      await el.updateComplete;
      expect(el.validity.valueMissing).toBe(true);
    });

    it('should be invalid when more options than max are selected', async () => {
      const { el } = await setupMultiple();
      el.max = 1;
      el.values = ['apple', 'banana'];
      await el.updateComplete;
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Select no more than 1 option.');
    });

    it('should not select more options than max with the mouse', async () => {
      const { el } = await setupMultiple();
      el.max = 2;
      await el.updateComplete;
      await openWithClick(el);
      await userEvent.click(getOption(el, 'apple'));
      await userEvent.click(getOption(el, 'apricot'));
      await userEvent.click(getOption(el, 'banana'));
      expect(el.values).toEqual(['apple', 'apricot']);
    });

    it('should still deselect an option when max is reached', async () => {
      const { el } = await setupMultiple();
      el.max = 1;
      el.values = ['apple'];
      await el.updateComplete;
      await openWithClick(el);
      await userEvent.click(getOption(el, 'apple'));
      expect(el.values).toEqual([]);
    });

    it('should ignore min and max when not multiple', async () => {
      const { el } = await setup({ value: 'apple' });
      el.min = 2;
      el.max = 0;
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });
  });
});
