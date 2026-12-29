import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import type { TextareaComponent } from './textarea.js';

import './textarea.js';

const setup = async (
  template = html`<forge-textarea label="Comments"></forge-textarea>`
): Promise<{ screen: ReturnType<typeof render>; el: TextareaComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-textarea') as TextareaComponent;
  await el.updateComplete;
  return { screen, el };
};

const getControl = (el: TextareaComponent): HTMLTextAreaElement => el.shadowRoot?.querySelector('textarea') as HTMLTextAreaElement;

describe('Textarea', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-textarea') as TextareaComponent;
    expect(el.value).toBe('');
    expect(el.rows).toBe(3);
    expect(el.resize).toBe('vertical');
    expect(el.minLength).toBeNull();
    expect(el.maxLength).toBeNull();
    expect(el.disabled).toBe(false);
    expect(el.readonly).toBe(false);
    expect(el.required).toBe(false);
  });

  it('should render a native textarea instead of an input', async () => {
    const { el } = await setup();
    expect(getControl(el)).not.toBeNull();
    expect(el.shadowRoot?.querySelector('input')).toBeNull();
  });

  it('should associate the label with the textarea', async () => {
    const { screen } = await setup();
    await expect.element(screen.getByRole('textbox', { name: 'Comments' })).toBeVisible();
  });

  it('should use the aria-label as the accessible name when there is no label', async () => {
    const { screen } = await setup(html`<forge-textarea aria-label="Notes"></forge-textarea>`);
    await expect.element(screen.getByRole('textbox', { name: 'Notes' })).toBeVisible();
  });

  it('should forward unprefixed aria attributes to the native textarea', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" roledescription="notes"></forge-textarea>`);
    expect(getControl(el).getAttribute('aria-roledescription')).toBe('notes');
  });

  it('should render the value', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" value="Hello"></forge-textarea>`);
    expect(getControl(el).value).toBe('Hello');
  });

  it('should update the textarea when value is set', async () => {
    const { el } = await setup();
    el.value = 'Updated';
    await el.updateComplete;
    expect(getControl(el).value).toBe('Updated');
  });

  it('should update value and dispatch change when the user types', async () => {
    const { el } = await setup();
    const changeSpy = vi.fn();
    el.addEventListener('change', changeSpy);

    await userEvent.type(getControl(el), 'Hello');
    await userEvent.tab();

    expect(el.value).toBe('Hello');
    expect(changeSpy).toHaveBeenCalledTimes(1);
  });

  it('should dispatch input as the user types', async () => {
    const { el } = await setup();
    const inputSpy = vi.fn();
    el.addEventListener('input', inputSpy);

    await userEvent.type(getControl(el), 'Hi');

    expect(inputSpy).toHaveBeenCalledTimes(2);
  });

  it('should allow multiple lines of text', async () => {
    const { el } = await setup();
    await userEvent.type(getControl(el), 'one{Enter}two');
    expect(el.value).toBe('one\ntwo');
  });

  it('should set the number of rows', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" rows="6"></forge-textarea>`);
    expect(getControl(el).rows).toBe(6);
  });

  it('should disable resizing when resize is none', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" resize="none"></forge-textarea>`);
    expect(getComputedStyle(getControl(el)).resize).toBe('none');
  });

  it('should allow vertical resizing by default', async () => {
    const { el } = await setup();
    expect(getComputedStyle(getControl(el)).resize).toBe('vertical');
  });

  it('should apply placeholder and autocomplete to the textarea', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" placeholder="Say something" autocomplete="off"></forge-textarea>`);
    expect(getControl(el).placeholder).toBe('Say something');
    expect(getControl(el).getAttribute('autocomplete')).toBe('off');
  });

  it('should apply disabled and readonly to the textarea', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" disabled readonly></forge-textarea>`);
    expect(getControl(el).disabled).toBe(true);
    expect(getControl(el).readOnly).toBe(true);
  });

  it('should apply length constraints', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" minlength="5" maxlength="20"></forge-textarea>`);
    expect(getControl(el).getAttribute('minlength')).toBe('5');
    expect(getControl(el).getAttribute('maxlength')).toBe('20');
  });

  it('should be invalid when the value is shorter than minlength', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" minlength="10"></forge-textarea>`);
    await userEvent.type(getControl(el), 'short');
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.tooShort).toBe(true);
  });

  it('should be invalid when required and empty', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" required></forge-textarea>`);
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
  });

  it('should show the validation message after the textarea loses focus', async () => {
    const { screen, el } = await setup(html`<forge-textarea label="Comments" required support-text="Tell us more"></forge-textarea>`);
    await userEvent.click(getControl(el));
    await userEvent.tab();
    await el.updateComplete;
    await expect.element(screen.getByText('Tell us more')).not.toBeInTheDocument();
    expect(el.shadowRoot?.querySelector('.support-text')?.textContent?.trim()).toBe(el.validationMessage);
  });

  it('should use a custom validity message', async () => {
    const { el } = await setup();
    el.setCustomValidity('Not allowed');
    expect(el.checkValidity()).toBe(false);
    expect(el.validationMessage).toBe('Not allowed');
  });

  it('should select all of the text', async () => {
    const { el } = await setup(html`<forge-textarea label="Comments" value="Select me"></forge-textarea>`);
    el.select();
    expect(getControl(el).selectionStart).toBe(0);
    expect(getControl(el).selectionEnd).toBe(9);
  });

  it('should submit the value with the form', async () => {
    const screen = render(html`<form><forge-textarea name="comments" value="Hello"></forge-textarea></form>`);
    const form = screen.container.querySelector('form') as HTMLFormElement;
    await (screen.container.querySelector('forge-textarea') as TextareaComponent).updateComplete;
    expect(new FormData(form).get('comments')).toBe('Hello');
  });

  it('should reset the value when the form is reset', async () => {
    const screen = render(html`<form><forge-textarea name="comments" value="initial"></forge-textarea></form>`);
    const form = screen.container.querySelector('form') as HTMLFormElement;
    const el = screen.container.querySelector('forge-textarea') as TextareaComponent;
    await el.updateComplete;

    el.value = 'changed';
    form.reset();
    await el.updateComplete;

    expect(el.value).toBe('initial');
  });

  describe('resize handle', () => {
    const getContainer = (el: TextareaComponent): HTMLElement => el.shadowRoot?.querySelector('.container') as HTMLElement;
    const getInnerEdges = (el: TextareaComponent): { left: number; right: number } => {
      const container = getContainer(el);
      const { left, right } = container.getBoundingClientRect();
      const { borderLeftWidth, borderRightWidth } = getComputedStyle(container);
      return { left: left + parseFloat(borderLeftWidth), right: right - parseFloat(borderRightWidth) };
    };

    it('should align the control with the container edges when there is no slotted content', async () => {
      const { el } = await setup();
      const { left, right } = getControl(el).getBoundingClientRect();
      const edges = getInnerEdges(el);
      expect(left).toBeCloseTo(edges.left);
      expect(right).toBeCloseTo(edges.right);
    });

    it('should align the control with the container edges when the start and end slots have content', async () => {
      const { el } = await setup(html`
        <forge-textarea label="Comments">
          <span slot="start">Start</span>
          <span slot="end">End</span>
        </forge-textarea>
      `);
      await vi.waitFor(() => {
        const { left, right } = getControl(el).getBoundingClientRect();
        const edges = getInnerEdges(el);
        expect(left).toBeCloseTo(edges.left);
        expect(right).toBeCloseTo(edges.right);
      });
    });

    it('should not overlap the slotted content with the text', async () => {
      const { el } = await setup(html`
        <forge-textarea label="Comments">
          <span slot="end">End</span>
        </forge-textarea>
      `);
      await vi.waitFor(() => {
        const end = el.shadowRoot?.querySelector('.end') as HTMLElement;
        const control = getControl(el);
        const contentRight = control.getBoundingClientRect().right - parseFloat(getComputedStyle(control).paddingRight);
        expect(contentRight).toBeLessThanOrEqual(end.getBoundingClientRect().left);
      });
    });
  });

  describe('autocapitalize', () => {
    it('should forward autocapitalize to the native control', async () => {
      const { el } = await setup(html`<forge-textarea label="Name" autocapitalize="words"></forge-textarea>`);
      expect(getControl(el).getAttribute('autocapitalize')).toBe('words');
    });

    it('should not set autocapitalize on the native control by default', async () => {
      const { el } = await setup();
      expect(getControl(el).hasAttribute('autocapitalize')).toBe(false);
    });

    it('should update the native control when autocapitalize changes', async () => {
      const { el } = await setup();
      el.autocapitalize = 'characters';
      await el.updateComplete;
      expect(getControl(el).getAttribute('autocapitalize')).toBe('characters');
    });
  });

  describe('dirname', () => {
    const submit = async (template: ReturnType<typeof html>): Promise<FormData> => {
      const screen = render(template);
      const el = screen.container.querySelector('forge-textarea') as HTMLElement & { updateComplete: Promise<boolean> };
      await el.updateComplete;
      return new FormData(screen.container.querySelector('form') as HTMLFormElement);
    };

    it('should submit the text direction under the dirname', async () => {
      const data = await submit(html`<form><forge-textarea name="note" dirname="note.dir" value="hello"></forge-textarea></form>`);
      expect(data.get('note')).toBe('hello');
      expect(data.get('note.dir')).toBe('ltr');
    });

    it('should submit rtl when the text is right to left', async () => {
      const data = await submit(html`<form dir="rtl"><forge-textarea name="note" dirname="note.dir" value="hello"></forge-textarea></form>`);
      expect(data.get('note.dir')).toBe('rtl');
    });

    it('should not submit a direction without a dirname', async () => {
      const data = await submit(html`<form><forge-textarea name="note" value="hello"></forge-textarea></form>`);
      expect(Array.from(data.keys())).toEqual(['note']);
    });

    it('should not submit a direction without a name', async () => {
      const data = await submit(html`<form><forge-textarea dirname="note.dir" value="hello"></forge-textarea></form>`);
      expect(Array.from(data.keys())).toEqual([]);
    });
  });

  describe('autocorrect and spellcheck', () => {
    it('should leave autocorrect and spellcheck unset on the native textarea by default', async () => {
      const { el } = await setup();
      expect(el.autocorrect).toBe(true);
      expect(el.spellcheck).toBe(true);
      expect(getControl(el).hasAttribute('autocorrect')).toBe(false);
      expect(getControl(el).spellcheck).toBe(true);
    });

    it('should turn off autocorrect on the native textarea when autocorrect="off"', async () => {
      const { el } = await setup(html`<forge-textarea label="Comments" autocorrect="off"></forge-textarea>`);
      expect(el.autocorrect).toBe(false);
      expect(getControl(el).getAttribute('autocorrect')).toBe('off');
    });

    it('should turn off spellcheck on the native textarea when spellcheck="false"', async () => {
      const { el } = await setup(html`<forge-textarea label="Comments" spellcheck="false"></forge-textarea>`);
      expect(el.spellcheck).toBe(false);
      expect(getControl(el).spellcheck).toBe(false);
    });

    it('should update the native textarea when the properties change', async () => {
      const { el } = await setup();
      el.autocorrect = false;
      el.spellcheck = false;
      await el.updateComplete;
      expect(getControl(el).getAttribute('autocorrect')).toBe('off');
      expect(getControl(el).spellcheck).toBe(false);
      el.autocorrect = true;
      el.spellcheck = true;
      await el.updateComplete;
      expect(getControl(el).hasAttribute('autocorrect')).toBe(false);
      expect(getControl(el).spellcheck).toBe(true);
    });
  });
});
