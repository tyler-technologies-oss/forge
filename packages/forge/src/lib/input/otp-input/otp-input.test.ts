import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import type { OtpInputComponent } from './otp-input.js';

import './otp-input.js';

const setup = async (
  template = html`<forge-otp-input label="Code"></forge-otp-input>`
): Promise<{ screen: ReturnType<typeof render>; el: OtpInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-otp-input') as OtpInputComponent;
  await el.updateComplete;
  return { screen, el };
};

const getControl = (el: OtpInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getCells = (el: OtpInputComponent): HTMLElement[] => Array.from(el.shadowRoot?.querySelectorAll<HTMLElement>('.cell') ?? []);
const getCellText = (el: OtpInputComponent): string[] => getCells(el).map(cell => cell.textContent?.trim() ?? '');
const getActiveIndexes = (el: OtpInputComponent): number[] =>
  getCells(el)
    .map((cell, index) => (cell.classList.contains('active') ? index : -1))
    .filter(index => index >= 0);

const clickCell = async (el: OtpInputComponent, index: number): Promise<void> => {
  const control = getControl(el).getBoundingClientRect();
  const cell = getCells(el)[index].getBoundingClientRect();
  await userEvent.click(getControl(el), { position: { x: cell.left + cell.width / 2 - control.left, y: cell.height / 2 } });
  await el.updateComplete;
};

const type = async (el: OtpInputComponent, text: string): Promise<void> => {
  getControl(el).focus();
  await userEvent.keyboard(text);
  await el.updateComplete;
};

describe('OtpInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup(html`<forge-otp-input label="Code" value="123"></forge-otp-input>`);
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-otp-input') as OtpInputComponent;
    expect(el.value).toBe('');
    expect(el.length).toBe(4);
    expect(el.type).toBe('numeric');
    expect(el.autocomplete).toBe('one-time-code');
  });

  describe('cells', () => {
    it('should render a cell for each character of the default length', async () => {
      const { el } = await setup();
      expect(getCells(el)).toHaveLength(4);
    });

    it('should render a cell for each character of the length', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="4"></forge-otp-input>`);
      expect(getCells(el)).toHaveLength(4);
    });

    it('should update the cells when the length changes', async () => {
      const { el } = await setup();
      el.length = 8;
      await el.updateComplete;
      expect(getCells(el)).toHaveLength(8);
    });

    it('should render a cell when the length is not a positive number', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="0"></forge-otp-input>`);
      expect(getCells(el)).toHaveLength(1);
    });

    it('should show each character of the value in its own cell', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="123" length="6"></forge-otp-input>`);
      expect(getCellText(el)).toEqual(['1', '2', '3', '', '', '']);
    });

    it('should use a single native input for all of the cells', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="123"></forge-otp-input>`);
      const controls = el.shadowRoot?.querySelectorAll('input') ?? [];
      expect(controls).toHaveLength(1);
      expect(controls[0].value).toBe('123');
    });

    it('should hide the cells from assistive technology', async () => {
      const { el } = await setup();
      expect(el.shadowRoot?.querySelector('.cells')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should show the placeholder in the empty cells', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="12" length="6" placeholder="•"></forge-otp-input>`);
      expect(getCellText(el)).toEqual(['1', '2', '•', '•', '•', '•']);
    });

    it('should show each character of a multi-character placeholder in its own cell', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="4" placeholder="abcd"></forge-otp-input>`);
      expect(getCellText(el)).toEqual(['a', 'b', 'c', 'd']);
    });
  });

  describe('value', () => {
    it('should truncate a value that is longer than the length', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="4" value="123456"></forge-otp-input>`);
      expect(el.value).toBe('1234');
      expect(getCellText(el)).toEqual(['1', '2', '3', '4']);
    });

    it('should remove characters from a value that are not allowed', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="1a2-3"></forge-otp-input>`);
      expect(el.value).toBe('123');
    });

    it('should truncate the value when the length is reduced', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="123456"></forge-otp-input>`);
      el.length = 3;
      await el.updateComplete;
      expect(el.value).toBe('123');
      expect(getControl(el).value).toBe('123');
    });

    it('should remove characters that are no longer allowed when the type changes', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" type="alphanumeric" value="1a2b"></forge-otp-input>`);
      expect(el.value).toBe('1a2b');
      el.type = 'numeric';
      await el.updateComplete;
      expect(el.value).toBe('12');
    });

    it('should allow any character when the type is text', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" type="text" value="a-1!"></forge-otp-input>`);
      expect(el.value).toBe('a-1!');
    });

    it('should reset to the default value when the form is reset', async () => {
      const screen = render(html`<form><forge-otp-input label="Code" length="6" value="123"></forge-otp-input></form>`);
      const el = screen.container.querySelector('forge-otp-input') as OtpInputComponent;
      await el.updateComplete;
      await type(el, '456');
      expect(el.value).toBe('123456');
      screen.container.querySelector('form')?.reset();
      await el.updateComplete;
      expect(el.value).toBe('123');
    });
  });

  describe('typing', () => {
    it('should add each typed character to the next cell', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="6"></forge-otp-input>`);
      await type(el, '123');
      expect(el.value).toBe('123');
      expect(getCellText(el)).toEqual(['1', '2', '3', '', '', '']);
    });

    it('should ignore characters that are not allowed', async () => {
      const { el } = await setup();
      await type(el, '1a2b3');
      expect(el.value).toBe('123');
      expect(getControl(el).value).toBe('123');
    });

    it('should allow letters when the type is alphanumeric', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" type="alphanumeric"></forge-otp-input>`);
      await type(el, 'a1-b2');
      expect(el.value).toBe('a1b2');
    });

    it('should not dispatch an input event when a typed character is ignored', async () => {
      const { el } = await setup();
      const onInput = vi.fn();
      el.addEventListener('input', onInput);
      await type(el, 'a');
      expect(onInput).not.toHaveBeenCalled();
    });

    it('should dispatch an input event when a character is added', async () => {
      const { el } = await setup();
      const onInput = vi.fn();
      el.addEventListener('input', onInput);
      await type(el, '1');
      expect(onInput).toHaveBeenCalledTimes(1);
    });

    it('should not accept more characters than the length when pasting', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="4"></forge-otp-input>`);
      await userEvent.fill(getControl(el), '123456');
      await el.updateComplete;
      expect(el.value).toBe('1234');
    });

    it('should replace the last character when typing into a full code', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="4" value="1234"></forge-otp-input>`);
      await type(el, '9');
      expect(el.value).toBe('1239');
    });

    it('should remove the last character with backspace', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="6"></forge-otp-input>`);
      await type(el, '123');
      await userEvent.keyboard('{Backspace}');
      await el.updateComplete;
      expect(el.value).toBe('12');
      expect(getCellText(el)).toEqual(['1', '2', '', '', '', '']);
    });

    it('should accept a pasted code and drop characters that are not allowed', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="6"></forge-otp-input>`);
      await userEvent.fill(getControl(el), '12 34-56789');
      await el.updateComplete;
      expect(el.value).toBe('123456');
    });

    it('should disable the native input when disabled', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="12" disabled></forge-otp-input>`);
      expect(getControl(el).disabled).toBe(true);
    });
  });

  describe('active cell', () => {
    it('should not mark a cell as active when not focused', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="12"></forge-otp-input>`);
      expect(getActiveIndexes(el)).toEqual([]);
    });

    it('should mark the first empty cell as active when focused', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="12"></forge-otp-input>`);
      getControl(el).focus();
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([2]);
    });

    it('should mark the first cell as active when focused while empty', async () => {
      const { el } = await setup();
      getControl(el).focus();
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([0]);
    });

    it('should mark the last cell as active when focused while full', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="4" value="1234"></forge-otp-input>`);
      getControl(el).focus();
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([3]);
    });

    it('should advance the active cell as characters are typed', async () => {
      const { el } = await setup();
      await type(el, '12');
      expect(getActiveIndexes(el)).toEqual([2]);
    });

    it('should clear the active cell when focus is lost', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="12"></forge-otp-input>`);
      getControl(el).focus();
      await el.updateComplete;
      getControl(el).blur();
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([]);
    });

    it('should move the active cell with the arrow keys', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="6" value="1234"></forge-otp-input>`);
      getControl(el).focus();
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([2]);
      await userEvent.keyboard('{ArrowRight}');
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([3]);
    });

    it('should not move the active cell past the first cell or the next empty cell', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="12"></forge-otp-input>`);
      getControl(el).focus();
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([2]);
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}');
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([0]);
    });

    it('should move the active cell to the start and end with the home and end keys', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="123"></forge-otp-input>`);
      getControl(el).focus();
      await userEvent.keyboard('{Home}');
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([0]);
      await userEvent.keyboard('{End}');
      await el.updateComplete;
      expect(getActiveIndexes(el)).toEqual([3]);
    });

    it('should replace the character in the active cell when typing', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="6" value="1234"></forge-otp-input>`);
      getControl(el).focus();
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}9');
      await el.updateComplete;
      expect(el.value).toBe('1934');
      expect(getActiveIndexes(el)).toEqual([2]);
    });

    it('should make the cell that is clicked active', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="1234"></forge-otp-input>`);
      await clickCell(el, 1);
      expect(getActiveIndexes(el)).toEqual([1]);
    });

    it('should make the next empty cell active when an empty cell is clicked', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="6" value="12"></forge-otp-input>`);
      await clickCell(el, 5);
      expect(getActiveIndexes(el)).toEqual([2]);
    });
  });

  describe('emphasis', () => {
    it('should outline each cell on all sides by default', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code"></forge-otp-input>`);
      const style = getComputedStyle(getCells(el)[0]);
      expect(style.borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(style.borderLeftColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(style.borderBottomColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(style.borderTopLeftRadius).not.toBe('0px');
    });

    it('should only outline the bottom of each cell when ghost', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" emphasis="ghost"></forge-otp-input>`);
      const style = getComputedStyle(getCells(el)[0]);
      expect(style.borderTopColor).toBe('rgba(0, 0, 0, 0)');
      expect(style.borderLeftColor).toBe('rgba(0, 0, 0, 0)');
      expect(style.borderRightColor).toBe('rgba(0, 0, 0, 0)');
      expect(style.borderBottomColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(style.borderTopLeftRadius).toBe('0px');
    });

    it('should keep the bottom outline of each cell when ghost and invalid', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" emphasis="ghost" value="12"></forge-otp-input>`);
      el.reportValidity();
      await el.updateComplete;
      const style = getComputedStyle(getCells(el)[0]);
      expect(style.borderTopColor).toBe('rgba(0, 0, 0, 0)');
      expect(style.borderBottomColor).not.toBe('rgba(0, 0, 0, 0)');
    });
  });

  describe('ai', () => {
    it('should use a gradient background and border on each cell when ai', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" ai></forge-otp-input>`);
      const style = getComputedStyle(getCells(el)[0]);
      expect(style.backgroundImage).toContain('radial-gradient');
      expect(style.borderLeftColor).toBe('rgba(0, 0, 0, 0)');
    });

    it('should not style the container when ai', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" ai></forge-otp-input>`);
      const style = getComputedStyle(el.shadowRoot!.querySelector('[part="container"]')!);
      expect(style.backgroundImage).toBe('none');
      expect(style.borderLeftWidth).toBe('0px');
    });

    it('should not use a gradient on the cells by default', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code"></forge-otp-input>`);
      expect(getComputedStyle(getCells(el)[0]).backgroundImage).toBe('none');
    });
  });

  describe('validation', () => {
    it('should be valid when empty and not required', async () => {
      const { el } = await setup();
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid when empty and required', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" required></forge-otp-input>`);
      expect(el.validity.valueMissing).toBe(true);
      expect(el.validity.tooShort).toBe(false);
    });

    it('should be invalid when the code is incomplete', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="6" value="123"></forge-otp-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.tooShort).toBe(true);
      expect(el.validationMessage).toBe('Enter all 6 characters.');
    });

    it('should be valid when the code is complete', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="123456"></forge-otp-input>`);
      expect(el.checkValidity()).toBe(true);
    });

    it('should become valid when the code is completed by typing', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" length="4" value="12"></forge-otp-input>`);
      expect(el.checkValidity()).toBe(false);
      await type(el, '34');
      expect(el.checkValidity()).toBe(true);
    });

    it('should use a custom validity message over the incomplete message', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" value="123"></forge-otp-input>`);
      el.setCustomValidity('Wrong code');
      expect(el.validationMessage).toBe('Wrong code');
    });
  });

  describe('forms', () => {
    it('should submit the value under its name', async () => {
      const screen = render(html`<form><forge-otp-input label="Code" length="6" name="code" value="123456"></forge-otp-input></form>`);
      const el = screen.container.querySelector('forge-otp-input') as OtpInputComponent;
      await el.updateComplete;
      const data = new FormData(screen.container.querySelector('form') as HTMLFormElement);
      expect(data.get('code')).toBe('123456');
    });
  });

  describe('native input', () => {
    it('should suggest one-time codes for autofill', async () => {
      const { el } = await setup();
      expect(getControl(el).getAttribute('autocomplete')).toBe('one-time-code');
    });

    it('should request a numeric keyboard when the type is numeric', async () => {
      const { el } = await setup();
      expect(getControl(el).getAttribute('inputmode')).toBe('numeric');
    });

    it('should not request a numeric keyboard when the type is not numeric', async () => {
      const { el } = await setup(html`<forge-otp-input label="Code" type="alphanumeric"></forge-otp-input>`);
      expect(getControl(el).hasAttribute('inputmode')).toBe(false);
    });
  });
});
