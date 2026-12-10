import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-lit';
import type { ChipInputComponent } from './chip-input.js';

import './chip-input.js';

const setup = async (
  template = html`<forge-chip-input label="Tags"></forge-chip-input>`
): Promise<{ screen: ReturnType<typeof render>; el: ChipInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-chip-input') as ChipInputComponent;
  await el.updateComplete;
  return { screen, el };
};

const getControl = (el: ChipInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getChips = (el: ChipInputComponent): HTMLElement[] => Array.from(el.shadowRoot?.querySelectorAll<HTMLElement>('forge-chip') ?? []);
const getChipText = (el: ChipInputComponent): Array<string | undefined> => getChips(el).map(chip => chip.textContent?.trim());
const getRemoveButton = (chip: HTMLElement): HTMLElement | null => chip.shadowRoot?.querySelector<HTMLElement>('[part="remove-button"]') ?? null;
const getActiveChip = (el: ChipInputComponent): HTMLElement | undefined => getChips(el).find(chip => chip.matches(':focus-within'));

const type = async (el: ChipInputComponent, text: string): Promise<void> => {
  await userEvent.click(getControl(el));
  await userEvent.keyboard(text);
  await el.updateComplete;
};

describe('ChipInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should be accessible when it has chips', async () => {
    const { el } = await setup();
    el.values = ['One', 'Two'];
    await el.updateComplete;
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-chip-input') as ChipInputComponent;
    expect(el.value).toBe('');
    expect(el.values).toEqual([]);
  });

  it('should associate the label with the native input', async () => {
    const { screen } = await setup();
    await expect.element(screen.getByLabelText('Tags')).toBeInTheDocument();
  });

  describe('adding chips', () => {
    it('should create a chip when enter is pressed', async () => {
      const { el } = await setup();
      await type(el, 'Apple{Enter}');
      expect(el.values).toEqual(['Apple']);
      expect(getChipText(el)).toEqual(['Apple']);
    });

    it('should clear the text when a chip is created', async () => {
      const { el } = await setup();
      await type(el, 'Apple{Enter}');
      expect(getControl(el).value).toBe('');
      expect(el.value).toBe('');
    });

    it('should keep focus in the input when a chip is created', async () => {
      const { el } = await setup();
      await type(el, 'Apple{Enter}');
      expect(el.shadowRoot?.activeElement).toBe(getControl(el));
    });

    it('should create a chip when focus leaves the input', async () => {
      const { el } = await setup(html`
        <forge-chip-input label="Tags"></forge-chip-input>
        <button>Next</button>
      `);
      await type(el, 'Apple');
      await userEvent.tab();
      await el.updateComplete;
      expect(el.values).toEqual(['Apple']);
      expect(getControl(el).value).toBe('');
    });

    it('should create multiple chips', async () => {
      const { el } = await setup();
      await type(el, 'Apple{Enter}Banana{Enter}Cherry{Enter}');
      expect(getChipText(el)).toEqual(['Apple', 'Banana', 'Cherry']);
    });

    it('should trim the text before creating a chip', async () => {
      const { el } = await setup();
      await type(el, '  Apple  {Enter}');
      expect(el.values).toEqual(['Apple']);
    });

    it('should not create a chip from empty text', async () => {
      const { el } = await setup();
      await type(el, '   {Enter}');
      expect(el.values).toEqual([]);
      expect(getControl(el).value).toBe('   ');
    });

    it('should not create a chip when the text is already a chip', async () => {
      const { el } = await setup();
      await type(el, 'Apple{Enter}Apple{Enter}');
      expect(el.values).toEqual(['Apple']);
      expect(getControl(el).value).toBe('');
    });

    it('should ignore duplicate values that are set programmatically', async () => {
      const { el } = await setup();
      el.values = ['Apple', 'Banana', 'Apple'];
      await el.updateComplete;
      expect(el.values).toEqual(['Apple', 'Banana']);
      expect(getChipText(el)).toEqual(['Apple', 'Banana']);
    });

    it('should dispatch a change event when a chip is created', async () => {
      const { el } = await setup();
      const onChange = vi.fn();
      el.addEventListener('change', onChange);
      await type(el, 'Apple{Enter}');
      expect(onChange).toHaveBeenCalledOnce();
    });

    it('should not dispatch a change event when no chip is created', async () => {
      const { el } = await setup();
      const onChange = vi.fn();
      el.addEventListener('change', onChange);
      await type(el, 'Apple');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should not create a chip when disabled', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" disabled></forge-chip-input>`);
      el.value = 'Apple';
      await el.updateComplete;
      el.dispatchEvent(new FocusEvent('focusout'));
      expect(el.values).toEqual([]);
    });

    it('should render chips that are set programmatically', async () => {
      const { el } = await setup();
      el.values = ['One', 'Two'];
      await el.updateComplete;
      expect(getChipText(el)).toEqual(['One', 'Two']);
    });

    it('should hide the placeholder once there are chips', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" placeholder="Add a tag"></forge-chip-input>`);
      expect(getControl(el).placeholder).toBe('Add a tag');
      el.values = ['One'];
      await el.updateComplete;
      expect(getControl(el).placeholder).toBe('');
    });
  });

  describe('removing chips', () => {
    it('should remove a chip when its remove button is clicked', async () => {
      const { el } = await setup();
      el.values = ['One', 'Two', 'Three'];
      await el.updateComplete;
      await userEvent.click(getRemoveButton(getChips(el)[1]) as HTMLElement);
      await el.updateComplete;
      expect(el.values).toEqual(['One', 'Three']);
      expect(getChipText(el)).toEqual(['One', 'Three']);
    });

    it('should dispatch a change event when a chip is removed', async () => {
      const { el } = await setup();
      el.values = ['One'];
      await el.updateComplete;
      const onChange = vi.fn();
      el.addEventListener('change', onChange);
      await userEvent.click(getRemoveButton(getChips(el)[0]) as HTMLElement);
      expect(onChange).toHaveBeenCalledOnce();
    });

    it('should remove the last chip when backspace is pressed in an empty input', async () => {
      const { el } = await setup();
      el.values = ['One', 'Two'];
      await el.updateComplete;
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{Backspace}');
      await el.updateComplete;
      expect(el.values).toEqual(['One']);
    });

    it('should remove the chip before the caret when backspace is pressed at the start of the text', async () => {
      const { el } = await setup();
      el.values = ['One', 'Two'];
      await el.updateComplete;
      await type(el, 'abc');
      await userEvent.keyboard('{Home}{Backspace}');
      await el.updateComplete;
      expect(el.values).toEqual(['One']);
      expect(getControl(el).value).toBe('abc');
    });

    it('should delete text instead of a chip when the caret is not at the start', async () => {
      const { el } = await setup();
      el.values = ['One'];
      await el.updateComplete;
      await type(el, 'abc');
      await userEvent.keyboard('{Backspace}');
      await el.updateComplete;
      expect(el.values).toEqual(['One']);
      expect(getControl(el).value).toBe('ab');
    });

    it('should move focus to the last chip when arrow left is pressed at the start of the input', async () => {
      const { el } = await setup();
      el.values = ['One', 'Two'];
      await el.updateComplete;
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowLeft}');
      expect(getActiveChip(el)).toBe(getChips(el)[1]);
    });

    it('should move focus between chips and the input with the arrow keys', async () => {
      const { el } = await setup();
      el.values = ['One', 'Two'];
      await el.updateComplete;
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
      expect(getActiveChip(el)).toBe(getChips(el)[0]);
      await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
      expect(el.shadowRoot?.activeElement).toBe(getControl(el));
    });

    it('should remove a focused chip with backspace and move focus to the next chip', async () => {
      const { el } = await setup();
      el.values = ['One', 'Two', 'Three'];
      await el.updateComplete;
      getChips(el)[0].focus();
      await userEvent.keyboard('{Backspace}');
      await el.updateComplete;
      expect(el.values).toEqual(['Two', 'Three']);
      expect(getActiveChip(el)).toBe(getChips(el)[0]);
    });

    it('should remove a focused chip with delete and move focus to the input when it was the last chip', async () => {
      const { el } = await setup();
      el.values = ['One', 'Two'];
      await el.updateComplete;
      getChips(el)[1].focus();
      await userEvent.keyboard('{Delete}');
      await el.updateComplete;
      expect(el.values).toEqual(['One']);
      expect(el.shadowRoot?.activeElement).toBe(getControl(el));
    });

    it('should keep the text that was typed when focus moves to a chip', async () => {
      const { el } = await setup();
      el.values = ['One'];
      await el.updateComplete;
      await type(el, 'abc');
      await userEvent.keyboard('{Home}{ArrowLeft}');
      await el.updateComplete;
      expect(getActiveChip(el)).toBe(getChips(el)[0]);
      expect(el.values).toEqual(['One']);
      expect(getControl(el).value).toBe('abc');
    });

    it('should create a chip from pending text when focus leaves from a chip', async () => {
      const { el } = await setup(html`
        <forge-chip-input label="Tags"></forge-chip-input>
        <button>Next</button>
      `);
      el.values = ['One'];
      await el.updateComplete;
      await type(el, 'abc');
      await userEvent.keyboard('{Home}{ArrowLeft}');
      await userEvent.tab({ shift: true });
      await userEvent.tab();
      await userEvent.tab();
      await el.updateComplete;
      expect(el.values).toEqual(['One', 'abc']);
    });
  });

  describe('layout', () => {
    it('should render the chips inline with the input', async () => {
      const { el } = await setup();
      el.values = ['One', 'Two'];
      await el.updateComplete;
      const [first, second] = getChips(el);
      const control = getControl(el);
      expect(first.getBoundingClientRect().top).toBe(second.getBoundingClientRect().top);
      expect(second.getBoundingClientRect().right).toBeLessThanOrEqual(control.getBoundingClientRect().left);
    });

    it('should wrap chips onto new lines and grow as they run out of space', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" style="inline-size: 240px"></forge-chip-input>`);
      const container = el.shadowRoot?.querySelector('[part="container"]') as HTMLElement;
      const initialHeight = container.getBoundingClientRect().height;
      el.values = ['Design', 'Engineering', 'Accessibility', 'Documentation', 'Research'];
      await el.updateComplete;
      const tops = new Set(getChips(el).map(chip => Math.round(chip.getBoundingClientRect().top)));
      expect(tops.size).toBeGreaterThan(1);
      expect(container.getBoundingClientRect().height).toBeGreaterThan(initialHeight);
    });

    it('should keep the input inside the container as chips wrap', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" style="inline-size: 240px"></forge-chip-input>`);
      el.values = ['Design', 'Engineering', 'Accessibility', 'Documentation', 'Research'];
      await el.updateComplete;
      const container = el.shadowRoot?.querySelector('[part="container"]') as HTMLElement;
      const control = getControl(el).getBoundingClientRect();
      const bounds = container.getBoundingClientRect();
      expect(control.bottom).toBeLessThanOrEqual(bounds.bottom);
      expect(control.right).toBeLessThanOrEqual(bounds.right);
      expect(control.width).toBeGreaterThan(0);
    });

    it('should focus the input when the empty space in the container is clicked', async () => {
      const { el } = await setup();
      el.values = ['One'];
      await el.updateComplete;
      const container = el.shadowRoot?.querySelector('[part="container"]') as HTMLElement;
      const { width, height } = container.getBoundingClientRect();
      await userEvent.click(container, { position: { x: width - 4, y: height / 2 } });
      expect(el.shadowRoot?.activeElement).toBe(getControl(el));
    });
  });

  describe('states', () => {
    it('should disable the chips and the input when disabled', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" disabled></forge-chip-input>`);
      el.values = ['One'];
      await el.updateComplete;
      expect(getControl(el).disabled).toBe(true);
      expect(getChips(el)[0].hasAttribute('disabled')).toBe(true);
    });

    it('should not remove chips when read only', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" readonly></forge-chip-input>`);
      el.values = ['One', 'Two'];
      await el.updateComplete;
      await userEvent.click(getControl(el));
      await userEvent.keyboard('{Backspace}');
      getRemoveButton(getChips(el)[0])?.click();
      await el.updateComplete;
      expect(el.values).toEqual(['One', 'Two']);
    });

    it('should hide the remove button when read only', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" readonly></forge-chip-input>`);
      el.values = ['One'];
      await el.updateComplete;
      const button = getRemoveButton(getChips(el)[0]);
      expect(button).not.toBeNull();
      expect(getComputedStyle(button as HTMLElement).display).toBe('none');
    });

    it('should not create a chip when read only', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" readonly></forge-chip-input>`);
      el.value = 'Apple';
      await el.updateComplete;
      getControl(el).focus();
      getControl(el).blur();
      expect(el.values).toEqual([]);
    });

    it('should use regular size chips when the density is large', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" density="large"></forge-chip-input>`);
      el.values = ['One'];
      await el.updateComplete;
      expect(getChips(el)[0].hasAttribute('dense')).toBe(false);
    });

    it('should use dense chips when the density is medium', async () => {
      const { el } = await setup();
      el.values = ['One'];
      await el.updateComplete;
      expect(getChips(el)[0].hasAttribute('dense')).toBe(true);
    });
  });

  describe('validation', () => {
    it('should be invalid when required and empty', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" required></forge-chip-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
    });

    it('should be valid when required and it has a chip', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" required></forge-chip-input>`);
      await type(el, 'Apple{Enter}');
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid again when the last chip is removed', async () => {
      const { el } = await setup(html`<forge-chip-input label="Tags" required></forge-chip-input>`);
      el.values = ['One'];
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
      await userEvent.click(getRemoveButton(getChips(el)[0]) as HTMLElement);
      await el.updateComplete;
      expect(el.checkValidity()).toBe(false);
    });
  });

  describe('forms', () => {
    it('should submit each chip under the name of the input', async () => {
      const { screen, el } = await setup(html`
        <form>
          <forge-chip-input label="Tags" name="tags"></forge-chip-input>
        </form>
      `);
      await type(el, 'Apple{Enter}Banana{Enter}');
      const form = screen.container.querySelector('form') as HTMLFormElement;
      expect(new FormData(form).getAll('tags')).toEqual(['Apple', 'Banana']);
    });

    it('should not submit the text that has not become a chip', async () => {
      const { screen, el } = await setup(html`
        <form>
          <forge-chip-input label="Tags" name="tags"></forge-chip-input>
        </form>
      `);
      await type(el, 'Apple{Enter}Banana');
      const form = screen.container.querySelector('form') as HTMLFormElement;
      expect(new FormData(form).getAll('tags')).toEqual(['Apple']);
    });

    it('should not submit anything when there are no chips', async () => {
      const { screen } = await setup(html`
        <form>
          <forge-chip-input label="Tags" name="tags"></forge-chip-input>
        </form>
      `);
      const form = screen.container.querySelector('form') as HTMLFormElement;
      expect(new FormData(form).has('tags')).toBe(false);
    });

    it('should restore the initial chips when the form is reset', async () => {
      const { screen, el } = await setup(html`
        <form>
          <forge-chip-input label="Tags" name="tags" .values=${['One']}></forge-chip-input>
        </form>
      `);
      await type(el, 'Two{Enter}draft');
      (screen.container.querySelector('form') as HTMLFormElement).reset();
      await el.updateComplete;
      expect(el.values).toEqual(['One']);
      expect(el.value).toBe('');
    });
  });
});
