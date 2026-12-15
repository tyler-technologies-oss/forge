import { customElement } from '@tylertech/forge-core';
import { html, TemplateResult } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { BaseLitElement } from '../base/base-lit-element.js';
import { createHideRef, hideWhenEmpty } from './lit-utils.js';

describe('hideWhenEmpty', () => {
  @customElement({ name: 'test-hide-when-empty-slot' })
  class TestHideWhenEmptySlot extends BaseLitElement {
    public readonly hideRef = createHideRef();

    public render(): TemplateResult {
      return html`<slot ${hideWhenEmpty(this.hideRef)}></slot>`;
    }
  }

  @customElement({ name: 'test-hide-when-empty-wrapper' })
  class TestHideWhenEmptyWrapper extends BaseLitElement {
    public readonly hideRef = createHideRef();

    public render(): TemplateResult {
      return html`<div ${hideWhenEmpty(this.hideRef)}><slot></slot></div>`;
    }
  }

  function renderHost<T extends HTMLElement>(template: TemplateResult, selector: string): T {
    const screen = render(template);
    return screen.container.querySelector(selector) as T;
  }

  describe('applied directly to a slot', () => {
    it('should hide the slot when nothing is assigned to it', async () => {
      const host = renderHost<TestHideWhenEmptySlot>(html`<test-hide-when-empty-slot></test-hide-when-empty-slot>`, 'test-hide-when-empty-slot');
      await host.updateComplete;

      const slot = host.shadowRoot!.querySelector('slot') as HTMLSlotElement;
      expect(getComputedStyle(slot).display).toBe('none');
      expect(host.hideRef.hidden).toBe(true);
    });

    it('should show the slot when content is assigned to it', async () => {
      const host = renderHost<TestHideWhenEmptySlot>(
        html`<test-hide-when-empty-slot><span>Content</span></test-hide-when-empty-slot>`,
        'test-hide-when-empty-slot'
      );
      await host.updateComplete;

      const slot = host.shadowRoot!.querySelector('slot') as HTMLSlotElement;
      expect(getComputedStyle(slot).display).not.toBe('none');
      expect(host.hideRef.hidden).toBe(false);
    });

    it('should show the slot once content is added and hide it again once the content is removed', async () => {
      const host = renderHost<TestHideWhenEmptySlot>(html`<test-hide-when-empty-slot></test-hide-when-empty-slot>`, 'test-hide-when-empty-slot');
      await host.updateComplete;
      const slot = host.shadowRoot!.querySelector('slot') as HTMLSlotElement;

      const content = document.createElement('span');
      host.append(content);
      await vi.waitFor(() => expect(getComputedStyle(slot).display).not.toBe('none'));
      expect(host.hideRef.hidden).toBe(false);

      content.remove();
      await vi.waitFor(() => expect(getComputedStyle(slot).display).toBe('none'));
      expect(host.hideRef.hidden).toBe(true);
    });
  });

  describe('applied to an element that wraps a slot', () => {
    it('should hide the wrapper when nothing is assigned to its slot', async () => {
      const host = renderHost<TestHideWhenEmptyWrapper>(html`<test-hide-when-empty-wrapper></test-hide-when-empty-wrapper>`, 'test-hide-when-empty-wrapper');
      await host.updateComplete;

      const wrapper = host.shadowRoot!.querySelector('div') as HTMLDivElement;
      expect(getComputedStyle(wrapper).display).toBe('none');
      expect(host.hideRef.hidden).toBe(true);
    });

    it('should show the wrapper when content is assigned to its slot', async () => {
      const host = renderHost<TestHideWhenEmptyWrapper>(
        html`<test-hide-when-empty-wrapper><span>Content</span></test-hide-when-empty-wrapper>`,
        'test-hide-when-empty-wrapper'
      );
      await host.updateComplete;

      const wrapper = host.shadowRoot!.querySelector('div') as HTMLDivElement;
      expect(getComputedStyle(wrapper).display).not.toBe('none');
      expect(host.hideRef.hidden).toBe(false);
    });
  });
});
