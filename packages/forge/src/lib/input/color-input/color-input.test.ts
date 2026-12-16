import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-lit';
import type { IColorPickerComponent } from '../../color-picker/color-picker.js';
import type { PopoverComponent } from '../../popover/popover.js';
import type { ColorInputComponent } from './color-input.js';

import '../../color-picker/color-picker.js';
import './color-input.js';

const setup = async (
  template = html`<forge-color-input label="Color"></forge-color-input>`
): Promise<{ screen: ReturnType<typeof render>; el: ColorInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-color-input') as ColorInputComponent;
  await el.updateComplete;
  return { screen, el };
};

interface PickerOptions {
  value?: string;
  format?: string;
  alpha?: boolean;
  disabled?: boolean;
  readonly?: boolean;
}

const setupWithPicker = async ({ value, format, alpha = false, disabled = false, readonly = false }: PickerOptions = {}): ReturnType<typeof setup> => {
  const result = await setup(html`
    <forge-color-input label="Color" value=${ifDefined(value)} format=${ifDefined(format)} ?alpha=${alpha} ?disabled=${disabled} ?readonly=${readonly}>
      <forge-color-picker slot="picker"></forge-color-picker>
    </forge-color-input>
  `);
  await vi.waitFor(() => expect(result.el.shadowRoot?.querySelector('[part="picker-button"]')).not.toBeNull());
  return result;
};

const getControl = (el: ColorInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getButton = (el: ColorInputComponent): HTMLButtonElement | null => el.shadowRoot?.querySelector('[part="picker-button"]') ?? null;
const getSwatch = (el: ColorInputComponent): HTMLElement => el.shadowRoot?.querySelector('[part="swatch"]') as HTMLElement;
const getPopover = (el: ColorInputComponent): PopoverComponent => el.shadowRoot?.querySelector('forge-popover') as PopoverComponent;
const getPicker = (el: ColorInputComponent): IColorPickerComponent => el.querySelector('forge-color-picker') as IColorPickerComponent;

const type = async (el: ColorInputComponent, text: string): Promise<void> => {
  await userEvent.click(getControl(el));
  await userEvent.keyboard(text);
  await el.updateComplete;
};

const waitForOpen = async (el: ColorInputComponent, open = true): Promise<void> => {
  await vi.waitFor(() => expect(getPopover(el).open).toBe(open));
  await el.updateComplete;
};

const pickColor = async (el: ColorInputComponent, hex: string): Promise<void> => {
  const input = (getPicker(el) as unknown as HTMLElement).shadowRoot?.querySelector('#forge-color-picker-hex-input') as HTMLInputElement;
  input.value = hex;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
};

const listen = (el: ColorInputComponent, name: string): ReturnType<typeof vi.fn> => {
  const handler = vi.fn();
  el.addEventListener(name, handler);
  return handler;
};

describe('ColorInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should be accessible with a picker', async () => {
    const { el } = await setupWithPicker({ value: '#1a73e8' });
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-color-input') as ColorInputComponent;
    expect(el.format).toBe('hex');
    expect(el.alpha).toBe(false);
    expect(el.value).toBe('');
  });

  describe('value', () => {
    it.each(['#1a73e8', 'rgb(26 115 232)', 'hsl(214 82% 51%)', 'oklch(0.6 0.2 260)', 'rebeccapurple'])('should accept %s', async value => {
      const { el } = await setup(html`<forge-color-input value=${value}></forge-color-input>`);
      expect(el.checkValidity()).toBe(true);
      expect(el.value).toBe(value);
    });

    it('should be valid when empty', async () => {
      const { el } = await setup();
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid when the text is not a color', async () => {
      const { el } = await setup(html`<forge-color-input value="not a color"></forge-color-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a valid color, for example #1a73e8.');
    });

    it('should describe the example in the current format when the text is not a color', async () => {
      const { el } = await setup(html`<forge-color-input value="nope" format="rgb"></forge-color-input>`);
      expect(el.validationMessage).toBe('Enter a valid color, for example rgb(26 115 232).');
    });

    it('should show the validation message after the user leaves an invalid input', async () => {
      const { el } = await setup();
      await type(el, 'nope');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="support-text"]')?.textContent).toContain('Enter a valid color');
    });

    it('should keep a custom validation message', async () => {
      const { el } = await setup(html`<forge-color-input value="nope"></forge-color-input>`);
      el.setCustomValidity('Pick a brand color');
      expect(el.validationMessage).toBe('Pick a brand color');
      el.setCustomValidity('');
      expect(el.validationMessage).toContain('Enter a valid color');
    });

    it('should be required', async () => {
      const { el } = await setup(html`<forge-color-input required></forge-color-input>`);
      expect(el.checkValidity()).toBe(false);
      el.value = '#fff';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should submit the value with a form', async () => {
      const screen = render(html`<form><forge-color-input name="color" value="rgb(26 115 232)"></forge-color-input></form>`);
      const el = screen.container.querySelector('forge-color-input') as ColorInputComponent;
      await el.updateComplete;
      const data = new FormData(screen.container.querySelector('form') as HTMLFormElement);
      expect(data.get('color')).toBe('rgb(26 115 232)');
    });
  });

  describe('format', () => {
    it('should rewrite a typed color in the format when the change is committed', async () => {
      const { el } = await setup();
      const onChange = listen(el, 'change');
      await type(el, 'rebeccapurple');
      expect(el.value).toBe('rebeccapurple');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.value).toBe('#663399');
      expect(getControl(el).value).toBe('#663399');
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should rewrite a typed color in a custom format', async () => {
      const { el } = await setup(html`<forge-color-input format="hsl"></forge-color-input>`);
      await type(el, '#1a73e8');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.value).toBe('hsl(214 82% 51%)');
    });

    it('should not rewrite text that is not a color', async () => {
      const { el } = await setup();
      await type(el, 'nope');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.value).toBe('nope');
    });

    it('should rewrite the value when the format changes', async () => {
      const { el } = await setup(html`<forge-color-input value="#1a73e8"></forge-color-input>`);
      el.format = 'oklch';
      await el.updateComplete;
      expect(el.value).toMatch(/^oklch\(/);
      expect(getControl(el).value).toBe(el.value);
      el.format = 'rgb';
      await el.updateComplete;
      expect(el.value).toBe('rgb(26 115 232)');
    });

    it('should not rewrite a value that is not a color when the format changes', async () => {
      const { el } = await setup(html`<forge-color-input value="nope"></forge-color-input>`);
      el.format = 'rgb';
      await el.updateComplete;
      expect(el.value).toBe('nope');
    });

    it('should fall back to hex for an unsupported format', async () => {
      const { el } = await setup(html`<forge-color-input format="cmyk"></forge-color-input>`);
      await type(el, 'rgb(26 115 232)');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.value).toBe('#1a73e8');
    });
  });

  describe('alpha', () => {
    it('should be invalid when the color is not opaque', async () => {
      const { el } = await setup(html`<forge-color-input value="rgb(26 115 232 / 0.5)"></forge-color-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe('Enter a color without transparency.');
    });

    it('should become valid when alpha is enabled', async () => {
      const { el } = await setup(html`<forge-color-input value="rgb(26 115 232 / 0.5)"></forge-color-input>`);
      el.alpha = true;
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should write the alpha channel when the color is translucent', async () => {
      const { el } = await setup(html`<forge-color-input alpha format="rgb"></forge-color-input>`);
      await type(el, '#1a73e880');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.value).toBe('rgb(26 115 232 / 0.5)');
    });

    it('should not write the alpha channel for an opaque color', async () => {
      const { el } = await setup(html`<forge-color-input alpha format="hex"></forge-color-input>`);
      await type(el, 'rgb(26 115 232 / 100%)');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.value).toBe('#1a73e8');
    });

    it('should leave a translucent color as typed when alpha is disabled', async () => {
      const { el } = await setup();
      await type(el, '#1a73e880');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.value).toBe('#1a73e880');
      expect(el.checkValidity()).toBe(false);
    });
  });

  describe('picker', () => {
    it('should not show a swatch button without a picker', async () => {
      const { el } = await setup(html`<forge-color-input value="#1a73e8"></forge-color-input>`);
      expect(getButton(el)).toBeNull();
    });

    it('should display the value as a swatch without a picker', async () => {
      const { el } = await setup(html`<forge-color-input value="#1a73e8"></forge-color-input>`);
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgb(26, 115, 232)');
      el.value = 'rebeccapurple';
      await el.updateComplete;
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgb(102, 51, 153)');
    });

    it('should show an empty swatch without a picker when the value is not a color', async () => {
      const { el } = await setup(html`<forge-color-input value="nope"></forge-color-input>`);
      expect(getSwatch(el).parentElement?.classList.contains('empty')).toBe(true);
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    });

    it('should keep the swatch but not the button when the picker is removed', async () => {
      const { el } = await setupWithPicker({ value: '#1a73e8' });
      getPicker(el).remove();
      await vi.waitFor(() => expect(getButton(el)).toBeNull());
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgb(26, 115, 232)');
    });

    it('should show a swatch button when a picker is slotted', async () => {
      const { el } = await setupWithPicker();
      expect(getButton(el)).not.toBeNull();
      expect(getButton(el)?.getAttribute('aria-label')).toBe('Choose color');
    });

    it('should remove the swatch button when the picker is removed', async () => {
      const { el } = await setupWithPicker();
      getPicker(el).remove();
      await vi.waitFor(() => expect(getButton(el)).toBeNull());
    });

    it('should display the value as the swatch color', async () => {
      const { el } = await setupWithPicker({ value: '#1a73e8' });
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgb(26, 115, 232)');
    });

    it('should display a value in any format as the swatch color', async () => {
      const { el } = await setupWithPicker({ value: 'hsl(214 82% 51%)' });
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgb(28, 116, 233)');
      el.value = 'rebeccapurple';
      await el.updateComplete;
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgb(102, 51, 153)');
    });

    it('should display the opacity of the value in the swatch', async () => {
      const { el } = await setupWithPicker({ value: 'rgb(26 115 232 / 0.5)', alpha: true });
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgba(26, 115, 232, 0.5)');
    });

    it('should have no swatch color when the value is empty or not a color', async () => {
      const { el } = await setupWithPicker({ value: 'nope' });
      expect(getButton(el)?.classList.contains('empty')).toBe(true);
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    });

    it('should show a state layer over the swatch button when hovered', async () => {
      const { el } = await setupWithPicker({ value: '#1a73e8' });
      const button = getButton(el) as HTMLElement;
      expect(getComputedStyle(button, '::before').opacity).toBe('0');
      await userEvent.hover(button);
      await vi.waitFor(() => expect(Number(getComputedStyle(button, '::before').opacity)).toBeGreaterThan(0));
    });

    it('should not show a state layer on a swatch without a picker', async () => {
      const { el } = await setup(html`<forge-color-input value="#1a73e8"></forge-color-input>`);
      const swatch = getSwatch(el).parentElement as HTMLElement;
      await userEvent.hover(swatch);
      expect(getComputedStyle(swatch, '::before').content).toBe('none');
    });

    it('should open the picker when the swatch is clicked', async () => {
      const { el } = await setupWithPicker({ value: '#1a73e8' });
      getButton(el)?.click();
      await waitForOpen(el);
      expect(getButton(el)?.getAttribute('aria-expanded')).toBe('true');
    });

    it('should close the picker when the swatch is clicked again', async () => {
      const { el } = await setupWithPicker();
      getButton(el)?.click();
      await waitForOpen(el);
      getButton(el)?.click();
      await waitForOpen(el, false);
    });

    it('should move focus into the picker when it opens', async () => {
      const { el } = await setupWithPicker();
      el.showPicker();
      await waitForOpen(el);
      await vi.waitFor(() => expect((getPicker(el) as unknown as HTMLElement).shadowRoot?.activeElement?.getAttribute('part')).toBe('gradient'));
    });

    it('should open the picker with the down arrow key', async () => {
      const { el } = await setupWithPicker();
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowDown}');
      await waitForOpen(el);
    });

    it('should close the picker and return focus to the input with the escape key', async () => {
      const { el } = await setupWithPicker();
      el.showPicker();
      await waitForOpen(el);
      await userEvent.keyboard('{Escape}');
      await waitForOpen(el, false);
      expect(el.shadowRoot?.activeElement).toBe(getControl(el));
    });

    it('should not open a picker that is disabled or read only', async () => {
      const disabled = await setupWithPicker({ disabled: true });
      disabled.el.showPicker();
      expect(getPopover(disabled.el).open).toBe(false);
      expect(getButton(disabled.el)?.disabled).toBe(true);
      const readonly = await setupWithPicker({ readonly: true });
      readonly.el.showPicker();
      expect(getPopover(readonly.el).open).toBe(false);
    });

    it.each([{ disabled: true }, { readonly: true }])('should not change the swatch appearance when %o', async options => {
      const normal = await setupWithPicker({ value: '#1a73e8' });
      const { el } = await setupWithPicker({ value: '#1a73e8', ...options });
      expect(getComputedStyle(getSwatch(el)).backgroundColor).toBe('rgb(26, 115, 232)');
      expect(getComputedStyle(getButton(el) as HTMLElement).opacity).toBe(getComputedStyle(getButton(normal.el) as HTMLElement).opacity);
      expect(getComputedStyle(getButton(el) as HTMLElement).opacity).toBe('1');
    });

    it('should not open without a picker', async () => {
      const { el } = await setup();
      el.showPicker();
      expect(getPopover(el).open).toBe(false);
    });

    it('should show the color of the value in the picker', async () => {
      const { el } = await setupWithPicker({ value: 'hsl(214 82% 51%)' });
      expect(getPicker(el).rgba).toMatchObject({ r: 28, g: 116, b: 233 });
    });

    it('should update the picker when the value changes', async () => {
      const { el } = await setupWithPicker({ value: '#1a73e8' });
      el.value = 'rgb(255 0 0)';
      await el.updateComplete;
      expect(getPicker(el).value).toBe('#ff0000');
    });

    it('should enable opacity in the picker with alpha', async () => {
      const { el } = await setupWithPicker({ value: 'rgb(26 115 232 / 0.5)', alpha: true });
      expect(getPicker(el).allowOpacity).toBe(true);
      expect(getPicker(el).rgba?.a).toBeCloseTo(0.5, 1);
      el.alpha = false;
      await el.updateComplete;
      expect(getPicker(el).allowOpacity).toBe(false);
    });

    it('should write a picked color in the format of the input', async () => {
      const { el } = await setupWithPicker({ format: 'rgb' });
      const onInput = listen(el, 'input');
      await pickColor(el, '#1a73e8');
      expect(el.value).toBe('rgb(26 115 232)');
      expect(getControl(el).value).toBe('rgb(26 115 232)');
      expect(onInput).toHaveBeenCalledTimes(1);
    });

    it('should write a picked translucent color with an alpha channel', async () => {
      const { el } = await setupWithPicker({ format: 'rgb', alpha: true });
      await pickColor(el, '#1a73e880');
      expect(el.value).toBe('rgb(26 115 232 / 0.5)');
    });

    it('should write a picked color without an alpha channel when alpha is disabled', async () => {
      const { el } = await setupWithPicker({ format: 'hex' });
      await pickColor(el, '#1a73e880');
      expect(el.value).toBe('#1a73e8');
    });

    it('should not change the picker while the value follows the picker', async () => {
      const { el } = await setupWithPicker({ format: 'hsl' });
      await pickColor(el, '#808080');
      expect(el.value).toBe('hsl(0 0% 50%)');
      expect(getPicker(el).value).toBe('#808080');
    });

    it('should dispatch a change event once when the picker closes with a different value', async () => {
      const { el } = await setupWithPicker({ value: '#1a73e8' });
      const onChange = listen(el, 'change');
      el.showPicker();
      await waitForOpen(el);
      await pickColor(el, '#ff0000');
      await pickColor(el, '#00ff00');
      expect(onChange).not.toHaveBeenCalled();
      el.hidePicker();
      expect(el.value).toBe('#00ff00');
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should not dispatch a change event when the picker closes with the same value', async () => {
      const { el } = await setupWithPicker({ value: '#1a73e8' });
      const onChange = listen(el, 'change');
      el.showPicker();
      await waitForOpen(el);
      await pickColor(el, '#ff0000');
      await pickColor(el, '#1a73e8');
      el.hidePicker();
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('clear button', () => {
    const getClear = (el: ColorInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="clear"]') ?? null;

    it('should not render the clear button by default', async () => {
      const { el } = await setup(html`<forge-color-input label="Color" value="#1a73e8"></forge-color-input>`);
      expect(el.clear).toBe(false);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when there is no value', async () => {
      const { el } = await setup(html`<forge-color-input label="Color" clear></forge-color-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should render the clear button when clear is set and there is a value', async () => {
      const { el } = await setup(html`<forge-color-input label="Color" value="#1a73e8" clear></forge-color-input>`);
      expect(getClear(el)).not.toBeNull();
    });

    it('should not render the clear button when disabled', async () => {
      const { el } = await setup(html`<forge-color-input label="Color" value="#1a73e8" clear disabled></forge-color-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when readonly', async () => {
      const { el } = await setup(html`<forge-color-input label="Color" value="#1a73e8" clear readonly></forge-color-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should remove the clear button when the input becomes disabled', async () => {
      const { el } = await setup(html`<forge-color-input label="Color" value="#1a73e8" clear></forge-color-input>`);
      el.disabled = true;
      await el.updateComplete;
      expect(getClear(el)).toBeNull();
    });

    it('should clear the value, dispatch events, and focus the input when clicked', async () => {
      const { screen, el } = await setup(html`<forge-color-input label="Color" value="#1a73e8" clear></forge-color-input>`);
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
      const { el } = await setup(html`<forge-color-input label="Field" autocomplete="off"></forge-color-input>`);
      expect((el.shadowRoot?.querySelector('input') as HTMLInputElement).getAttribute('autocomplete')).toBe('off');
    });

    it('should not set autocomplete on the native input by default', async () => {
      const { el } = await setup();
      expect((el.shadowRoot?.querySelector('input') as HTMLInputElement).hasAttribute('autocomplete')).toBe(false);
    });
  });
});
