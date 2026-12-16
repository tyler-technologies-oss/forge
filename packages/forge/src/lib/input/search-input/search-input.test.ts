import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import type { SearchInputComponent } from './search-input.js';

import './search-input.js';

const setup = async (
  template = html`<forge-search-input label="Search"></forge-search-input>`
): Promise<{ screen: ReturnType<typeof render>; el: SearchInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-search-input') as SearchInputComponent;
  await el.updateComplete;
  return { screen, el };
};

const getControl = (el: SearchInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getClear = (el: SearchInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('.clear') ?? null;
const getSearchButton = (el: SearchInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('.search') ?? null;

describe('SearchInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup(html`<forge-search-input label="Search" value="query"></forge-search-input>`);
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-search-input') as SearchInputComponent;
    expect(el.value).toBe('');
    expect(el.clear).toBe(false);
    expect(el.minLength).toBeNull();
    expect(el.maxLength).toBeNull();
    expect(el.pattern).toBe('');
    expect(el.incremental).toBe(false);
    expect(el.throttle).toBe(0);
  });

  it('should render a search control', async () => {
    const { el } = await setup();
    expect(getControl(el).type).toBe('search');
  });

  describe('search button', () => {
    it('should render the search button at the end of the input', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query" clear></forge-search-input>`);
      const buttons = Array.from(el.shadowRoot?.querySelectorAll('forge-icon-button') ?? []);
      expect(buttons.map(button => button.getAttribute('part'))).toEqual(['clear', 'search']);
    });

    it('should render the search button when the value is empty', async () => {
      const { el } = await setup();
      expect(getSearchButton(el)).not.toBeNull();
    });

    it('should render the search button when clear is not set', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query"></forge-search-input>`);
      expect(getSearchButton(el)).not.toBeNull();
    });

    it('should dispatch search without changing the value when clicked', async () => {
      const { screen, el } = await setup(html`<forge-search-input label="Search" value="query"></forge-search-input>`);
      const searchSpy = vi.fn();
      const changeSpy = vi.fn();
      el.addEventListener('search', searchSpy);
      el.addEventListener('change', changeSpy);

      await screen.getByRole('button', { name: 'Search', exact: true }).click();

      expect(searchSpy).toHaveBeenCalledTimes(1);
      expect(changeSpy).not.toHaveBeenCalled();
      expect(el.value).toBe('query');
    });

    it('should disable the search button when disabled', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" disabled></forge-search-input>`);
      expect(getSearchButton(el)?.hasAttribute('disabled')).toBe(true);
    });
  });

  it('should render a pill-shaped container', async () => {
    const { el } = await setup();
    const container = el.shadowRoot?.querySelector('.container') as HTMLElement;
    const { borderTopLeftRadius, blockSize } = getComputedStyle(container);
    expect(parseFloat(borderTopLeftRadius)).toBeGreaterThanOrEqual(parseFloat(blockSize) / 2);
  });

  it('should allow the shape to be overridden with the input shape token', async () => {
    const { el } = await setup();
    el.style.setProperty('--forge-input-shape', '2px');
    const container = el.shadowRoot?.querySelector('.container') as HTMLElement;
    expect(getComputedStyle(container).borderTopLeftRadius).toBe('2px');
  });

  it('should update value and dispatch change when the user types', async () => {
    const { el } = await setup();
    const changeSpy = vi.fn();
    el.addEventListener('change', changeSpy);

    await userEvent.type(getControl(el), 'forge');
    await userEvent.tab();

    expect(el.value).toBe('forge');
    expect(changeSpy).toHaveBeenCalledTimes(1);
  });

  describe('clear button', () => {
    it('should not render the clear button by default', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query"></forge-search-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when empty', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" clear></forge-search-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should render the clear button when there is a value', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query" clear></forge-search-input>`);
      expect(getClear(el)).not.toBeNull();
    });

    it('should show the clear button after the user types', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" clear></forge-search-input>`);
      await userEvent.type(getControl(el), 'a');
      await el.updateComplete;
      expect(getClear(el)).not.toBeNull();
    });

    it('should not render the clear button when disabled', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query" clear disabled></forge-search-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when readonly', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query" clear readonly></forge-search-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should clear the value and dispatch events when clicked', async () => {
      const { screen, el } = await setup(html`<forge-search-input label="Search" value="query" clear></forge-search-input>`);
      const inputSpy = vi.fn();
      const changeSpy = vi.fn();
      const searchSpy = vi.fn();
      el.addEventListener('input', inputSpy);
      el.addEventListener('change', changeSpy);
      el.addEventListener('search', searchSpy);

      await screen.getByRole('button', { name: 'Clear search' }).click();
      await el.updateComplete;

      expect(el.value).toBe('');
      expect(getControl(el).value).toBe('');
      expect(inputSpy).toHaveBeenCalledTimes(1);
      expect(changeSpy).toHaveBeenCalledTimes(1);
      expect(searchSpy).toHaveBeenCalledTimes(1);
    });

    it('should return focus to the input and remove the button after clearing', async () => {
      const { screen, el } = await setup(html`<forge-search-input label="Search" value="query" clear></forge-search-input>`);

      await screen.getByRole('button', { name: 'Clear search' }).click();
      await el.updateComplete;

      expect(el.shadowRoot?.activeElement).toBe(getControl(el));
      expect(getClear(el)).toBeNull();
    });
  });

  describe('keyboard', () => {
    it('should dispatch search when Enter is pressed', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query"></forge-search-input>`);
      const searchSpy = vi.fn();
      el.addEventListener('search', searchSpy);

      getControl(el).focus();
      await userEvent.keyboard('{Enter}');

      expect(searchSpy).toHaveBeenCalledTimes(1);
      expect(el.value).toBe('query');
    });

    it('should clear the value and dispatch search when Escape is pressed', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query"></forge-search-input>`);
      const searchSpy = vi.fn();
      el.addEventListener('search', searchSpy);

      getControl(el).focus();
      await userEvent.keyboard('{Escape}');
      await el.updateComplete;

      expect(el.value).toBe('');
      expect(getControl(el).value).toBe('');
      expect(searchSpy).toHaveBeenCalledTimes(1);
    });

    it('should not prevent Escape when the value is empty', async () => {
      const { el } = await setup();
      const searchSpy = vi.fn();
      const keydownSpy = vi.fn((event: KeyboardEvent) => event.defaultPrevented);
      el.addEventListener('search', searchSpy);
      el.addEventListener('keydown', keydownSpy);

      getControl(el).focus();
      await userEvent.keyboard('{Escape}');

      expect(searchSpy).not.toHaveBeenCalled();
      expect(keydownSpy).toHaveReturnedWith(false);
    });

    it('should not clear the value with Escape when readonly', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query" readonly></forge-search-input>`);

      getControl(el).focus();
      await userEvent.keyboard('{Escape}');

      expect(el.value).toBe('query');
    });
  });

  describe('incremental', () => {
    it('should not dispatch search when the user types by default', async () => {
      const { el } = await setup();
      const searchSpy = vi.fn();
      el.addEventListener('search', searchSpy);

      getControl(el).focus();
      await userEvent.keyboard('abc');

      expect(searchSpy).not.toHaveBeenCalled();
    });

    it('should dispatch search for every change when incremental', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" incremental></forge-search-input>`);
      const searchSpy = vi.fn();
      el.addEventListener('search', searchSpy);

      getControl(el).focus();
      await userEvent.keyboard('abc');

      expect(searchSpy).toHaveBeenCalledTimes(3);
      expect(el.value).toBe('abc');
    });

    it('should dispatch search once when cleared with the clear button', async () => {
      const { screen, el } = await setup(html`<forge-search-input label="Search" value="query" clear incremental></forge-search-input>`);
      const searchSpy = vi.fn();
      el.addEventListener('search', searchSpy);

      await screen.getByRole('button', { name: 'Clear search' }).click();

      expect(el.value).toBe('');
      expect(searchSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch search once when Enter is pressed', async () => {
      const { el } = await setup(html`<forge-search-input label="Search" value="query" incremental></forge-search-input>`);
      const searchSpy = vi.fn();
      el.addEventListener('search', searchSpy);

      getControl(el).focus();
      await userEvent.keyboard('{Enter}');

      expect(searchSpy).toHaveBeenCalledTimes(1);
    });

    describe('throttle', () => {
      it('should dispatch the first change immediately and the latest changes once the delay ends', async () => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
          const { el } = await setup(html`<forge-search-input label="Search" incremental throttle="100"></forge-search-input>`);
          const searchSpy = vi.fn();
          el.addEventListener('search', searchSpy);

          getControl(el).focus();
          await userEvent.keyboard('abc');

          expect(searchSpy).toHaveBeenCalledTimes(1);

          vi.advanceTimersByTime(100);
          expect(searchSpy).toHaveBeenCalledTimes(2);

          vi.advanceTimersByTime(500);
          expect(searchSpy).toHaveBeenCalledTimes(2);
        } finally {
          vi.useRealTimers();
        }
      });

      it('should not dispatch a pending search after Enter has dispatched one', async () => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
          const { el } = await setup(html`<forge-search-input label="Search" incremental throttle="100"></forge-search-input>`);
          const searchSpy = vi.fn();
          el.addEventListener('search', searchSpy);

          getControl(el).focus();
          await userEvent.keyboard('ab{Enter}');
          expect(searchSpy).toHaveBeenCalledTimes(2);

          vi.advanceTimersByTime(500);
          expect(searchSpy).toHaveBeenCalledTimes(2);
        } finally {
          vi.useRealTimers();
        }
      });

      it('should not throttle when incremental is not set', async () => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
          const { el } = await setup(html`<forge-search-input label="Search" throttle="100"></forge-search-input>`);
          const searchSpy = vi.fn();
          el.addEventListener('search', searchSpy);

          getControl(el).focus();
          await userEvent.keyboard('abc');
          vi.advanceTimersByTime(500);

          expect(searchSpy).not.toHaveBeenCalled();
        } finally {
          vi.useRealTimers();
        }
      });
    });
  });

  it('should apply length and pattern constraints', async () => {
    const { el } = await setup(html`<forge-search-input label="Search" minlength="2" maxlength="20" pattern="[a-z]+"></forge-search-input>`);
    const control = getControl(el);
    expect(control.getAttribute('minlength')).toBe('2');
    expect(control.getAttribute('maxlength')).toBe('20');
    expect(control.getAttribute('pattern')).toBe('[a-z]+');
  });

  it('should be invalid when required and empty', async () => {
    const { el } = await setup(html`<forge-search-input label="Search" required></forge-search-input>`);
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
  });

  it('should submit the value with the form', async () => {
    const screen = render(html`<form><forge-search-input name="q" value="forge"></forge-search-input></form>`);
    const form = screen.container.querySelector('form') as HTMLFormElement;
    await (screen.container.querySelector('forge-search-input') as SearchInputComponent).updateComplete;
    expect(new FormData(form).get('q')).toBe('forge');
  });

  it('should reset the value when the form is reset', async () => {
    const screen = render(html`<form><forge-search-input name="q" value="initial"></forge-search-input></form>`);
    const form = screen.container.querySelector('form') as HTMLFormElement;
    const el = screen.container.querySelector('forge-search-input') as SearchInputComponent;
    await el.updateComplete;

    el.value = 'changed';
    form.reset();
    await el.updateComplete;

    expect(el.value).toBe('initial');
  });

  describe('autocapitalize', () => {
    it('should forward autocapitalize to the native control', async () => {
      const { el } = await setup(html`<forge-search-input label="Name" autocapitalize="words"></forge-search-input>`);
      expect((el.shadowRoot?.querySelector('input') as HTMLInputElement).getAttribute('autocapitalize')).toBe('words');
    });

    it('should not set autocapitalize on the native control by default', async () => {
      const { el } = await setup();
      expect((el.shadowRoot?.querySelector('input') as HTMLInputElement).hasAttribute('autocapitalize')).toBe(false);
    });

    it('should update the native control when autocapitalize changes', async () => {
      const { el } = await setup();
      el.autocapitalize = 'characters';
      await el.updateComplete;
      expect((el.shadowRoot?.querySelector('input') as HTMLInputElement).getAttribute('autocapitalize')).toBe('characters');
    });
  });

  describe('dirname', () => {
    const submit = async (template: ReturnType<typeof html>): Promise<FormData> => {
      const screen = render(template);
      const el = screen.container.querySelector('forge-search-input') as HTMLElement & { updateComplete: Promise<boolean> };
      await el.updateComplete;
      return new FormData(screen.container.querySelector('form') as HTMLFormElement);
    };

    it('should submit the text direction under the dirname', async () => {
      const data = await submit(html`<form><forge-search-input name="note" dirname="note.dir" value="hello"></forge-search-input></form>`);
      expect(data.get('note')).toBe('hello');
      expect(data.get('note.dir')).toBe('ltr');
    });

    it('should submit rtl when the text is right to left', async () => {
      const data = await submit(html`<form dir="rtl"><forge-search-input name="note" dirname="note.dir" value="hello"></forge-search-input></form>`);
      expect(data.get('note.dir')).toBe('rtl');
    });

    it('should not submit a direction without a dirname', async () => {
      const data = await submit(html`<form><forge-search-input name="note" value="hello"></forge-search-input></form>`);
      expect(Array.from(data.keys())).toEqual(['note']);
    });

    it('should not submit a direction without a name', async () => {
      const data = await submit(html`<form><forge-search-input dirname="note.dir" value="hello"></forge-search-input></form>`);
      expect(Array.from(data.keys())).toEqual([]);
    });
  });
});
