import { html } from 'lit';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import { frame, task } from '../core/utils/utils.js';
import type { IOpenIconComponent, OpenIconComponent } from '../open-icon/open-icon.js';
import { EXPANSION_PANEL_CONSTANTS, emulateUserToggle } from './expansion-panel-constants.js';
import type { ExpansionPanelComponent } from './expansion-panel.js';

import '../button/button.js';
import '../open-icon/open-icon.js';
import './expansion-panel.js';
import { emulateReducedMotion, getMovementAnimations } from '../core/testing/reduced-motion.js';

// Animation duration + buffer for transitionend event
const ANIMATION_TIMEOUT = 500;

describe('Expansion Panel', () => {
  it('should initialize', async () => {
    const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

    await expect(el).toBeAccessible();
  });

  it('should be accessible with expected structure and ARIA attributes', async () => {
    const screen = render(html`
      <forge-expansion-panel trigger="button-id">
        <button slot="header" id="button-id" aria-labelledby="label">
          <span id="label">Header</span>
        </button>
        <div>Content</div>
      </forge-expansion-panel>
    `);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

    await expect(el).toBeAccessible();

    const button = el.querySelector('button') as HTMLElement;
    const content = el.querySelector('forge-expansion-panel>div') as HTMLElement;
    expect(button.getAttribute('aria-controls')).not.toBeNull();
    expect(button.getAttribute('aria-controls')).toBe(content?.getAttribute('id'));
    expect(button.getAttribute('aria-expanded')).toBe('false');
    el.open = true;
    await task();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    await expect(el).toBeAccessible();
    el.open = false;
    await task();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('should have expected default values', async () => {
    const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

    expect(el.open).toBe(false);
    expect(el.orientation).toBe('vertical');
    expect(el.animationType).toBe('default');
  });

  it('should set open by default', async () => {
    const screen = render(html`<forge-expansion-panel open></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

    expect(el.open).toBe(true);
    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
  });

  it('should set open via attribute', async () => {
    const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
    await el.updateComplete;
    const contentEl = getContentElement(el);

    expect(el.open).toBe(false);
    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(false);
    expect(contentEl.getAttribute('hidden')).toBe('until-found');

    el.setAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN, '');
    await el.updateComplete;

    expect(el.open).toBe(true);
    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
    expect(contentEl.hasAttribute('hidden')).toBe(false);
  });

  it('should set open via property', async () => {
    const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
    await task();
    const contentEl = getContentElement(el);

    expect(el.open).toBe(false);
    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(false);
    expect(contentEl.getAttribute('hidden')).toBe('until-found');

    el.open = true;
    await task();

    expect(el.open).toBe(true);
    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
    expect(contentEl.hasAttribute('hidden')).toBe(false);
  });

  it('should set open attribute to true when toggle() is called', async () => {
    const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
    await task();
    const contentEl = getContentElement(el);

    el.toggle();
    await task();

    expect(el.open).toBe(true);
    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
    expect(contentEl.hasAttribute('hidden')).toBe(false);
  });

  it('should set open attribute to false when toggle() is called', async () => {
    const screen = render(html`<forge-expansion-panel open></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
    await el.updateComplete;
    const contentEl = getContentElement(el);

    el.toggle();
    await el.updateComplete;
    mockTransitionEvent(contentEl, 'end', 'grid-template-rows');
    await el.updateComplete;

    expect(el.open).toBe(false);
    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(false);
    expect(contentEl.getAttribute('hidden')).toBe('until-found');
  });

  it('should set opening state attribute while toggle animation is in progress', async () => {
    const screen = render(html`<forge-expansion-panel><div style="height: 100px;">Test</div></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
    await task();
    const contentEl = getContentElement(el);

    const animationCompleteSpy = vi.fn();
    el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.ANIMATION_COMPLETE, animationCompleteSpy);
    mockTransitionEvent(contentEl, 'start', 'grid-template-rows');

    await vi.waitFor(() => {
      expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPENING)).toBe(true);
    });

    mockTransitionEvent(contentEl, 'end', 'grid-template-rows');

    expect(animationCompleteSpy).toHaveBeenCalledOnce();
    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPENING)).toBe(false);
  });

  it('should not set opening state attribute when animation type is set to none', async () => {
    const screen = render(html`<forge-expansion-panel animation-type="none"><div>Test</div></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

    el.toggle();

    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPENING)).toBe(false);

    await task(ANIMATION_TIMEOUT);

    expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPENING)).toBe(false);
  });

  it('should dispatch animation-complete event when toggle animation is complete', async () => {
    const screen = render(html`<forge-expansion-panel><div>Test</div></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
    await task();
    const contentEl = getContentElement(el);

    const animationCompleteSpy = vi.fn();
    el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.ANIMATION_COMPLETE, animationCompleteSpy);
    mockTransitionEvent(contentEl, 'end', 'grid-template-rows');

    expect(animationCompleteSpy).toHaveBeenCalledOnce();
  });

  it('should not dispatch animation-complete event when animation type is set to none', async () => {
    const screen = render(html`<forge-expansion-panel animation-type="none"><div>Test</div></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

    const animationCompleteSpy = vi.fn();
    el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.ANIMATION_COMPLETE, animationCompleteSpy);

    el.toggle();

    await task(ANIMATION_TIMEOUT);

    expect(animationCompleteSpy).not.toHaveBeenCalled();
  });

  it('should set content hidden attribute when toggled close', async () => {
    const screen = render(html`<forge-expansion-panel open></forge-expansion-panel>`);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
    await el.updateComplete;
    const contentEl = getContentElement(el);

    el.toggle();
    await el.updateComplete;
    mockTransitionEvent(contentEl, 'end', 'grid-template-rows');
    await el.updateComplete;

    expect(contentEl.getAttribute('hidden')).toBe('until-found');
  });

  describe('orientation', () => {
    it('should set orientation via attribute', async () => {
      const screen = render(html`<forge-expansion-panel orientation="horizontal"></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expect(el.orientation).toBe('horizontal');
    });

    it('should set orientation via property', async () => {
      const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expect(el.orientation).toBe('vertical');

      el.orientation = 'horizontal';

      expect(el.orientation).toBe('horizontal');
    });
  });

  describe('states', () => {
    it('should apply open state when panel is open', async () => {
      const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expect(el.matches(':state(open)')).toBe(false);

      el.open = true;
      await task();

      expect(el.matches(':state(open)')).toBe(true);
    });

    it('should remove open state when panel is closed', async () => {
      const screen = render(html`<forge-expansion-panel open></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();

      expect(el.matches(':state(open)')).toBe(true);

      el.open = false;
      await task();

      expect(el.matches(':state(open)')).toBe(false);
    });

    it('should apply horizontal state when orientation is horizontal', async () => {
      const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expect(el.matches(':state(horizontal)')).toBe(false);

      el.orientation = 'horizontal';
      await task();

      expect(el.matches(':state(horizontal)')).toBe(true);
    });

    it('should remove horizontal state when orientation is vertical', async () => {
      const screen = render(html`<forge-expansion-panel orientation="horizontal"></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();

      expect(el.matches(':state(horizontal)')).toBe(true);

      el.orientation = 'vertical';
      await task();

      expect(el.matches(':state(horizontal)')).toBe(false);
    });

    it('should have open state when opened by default', async () => {
      const screen = render(html`<forge-expansion-panel open></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();

      expect(el.matches(':state(open)')).toBe(true);
    });

    it('should have horizontal state when set via attribute', async () => {
      const screen = render(html`<forge-expansion-panel orientation="horizontal"></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();

      expect(el.matches(':state(horizontal)')).toBe(true);
    });

    it('should toggle open state when toggled via toggle method', async () => {
      const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expect(el.matches(':state(open)')).toBe(false);

      el.toggle();
      await task();

      expect(el.matches(':state(open)')).toBe(true);

      el.toggle();
      await task();

      expect(el.matches(':state(open)')).toBe(false);
    });

    it('should apply both open and horizontal states simultaneously', async () => {
      const screen = render(html`<forge-expansion-panel open orientation="horizontal"></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();

      expect(el.matches(':state(open)')).toBe(true);
      expect(el.matches(':state(horizontal)')).toBe(true);
    });
  });

  describe('hidden until-found', () => {
    it('should set hidden="until-found" right after closing when reduced motion is preferred', async () => {
      const screen = render(html`
        <forge-expansion-panel open>
          <button slot="header">Header</button>
          <div>Searchable content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();
      const contentEl = getContentElement(el);
      const originalMatchMedia = window.matchMedia;
      const matchMediaSpy = vi
        .spyOn(window, 'matchMedia')
        .mockImplementation(query =>
          query.includes('prefers-reduced-motion') ? ({ matches: true } as MediaQueryList) : originalMatchMedia.call(window, query)
        );

      try {
        el.open = false;
        await el.updateComplete;

        expect(contentEl.getAttribute('hidden')).toBe('until-found');
      } finally {
        matchMediaSpy.mockRestore();
      }
    });

    it('should set hidden="until-found" on content element when closed', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div>Searchable content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();
      const contentEl = getContentElement(el);

      expect(el.open).toBe(false);
      expect(contentEl.getAttribute('hidden')).toBe('until-found');
    });

    it('should not set hidden attribute on content element when open', async () => {
      const screen = render(html`
        <forge-expansion-panel open>
          <button slot="header">Header</button>
          <div>Searchable content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();
      const contentEl = getContentElement(el);

      expect(el.open).toBe(true);
      expect(contentEl.hasAttribute('hidden')).toBe(false);
    });

    it('should not set hidden attribute on content element while animating', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div style="height: 100px;">Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();
      const contentEl = getContentElement(el);

      expect(contentEl.getAttribute('hidden')).toBe('until-found');

      el.toggle();
      mockTransitionEvent(contentEl, 'start', 'grid-template-rows');
      await task();

      expect(contentEl.hasAttribute('hidden')).toBe(false);

      mockTransitionEvent(contentEl, 'end', 'grid-template-rows');
      await task();

      expect(contentEl.hasAttribute('hidden')).toBe(false);
    });

    it('should open panel when beforematch event fires', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div>Searchable content text</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();
      const contentEl = getContentElement(el);

      expect(el.open).toBe(false);
      expect(contentEl.getAttribute('hidden')).toBe('until-found');

      const beforeMatchEvent = new Event('beforematch', { bubbles: true, cancelable: true });
      contentEl.dispatchEvent(beforeMatchEvent);
      await task();

      expect(el.open).toBe(true);
      expect(contentEl.hasAttribute('hidden')).toBe(false);
    });

    it('should make content searchable via hidden="until-found"', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div>This is unique searchable text in the panel</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();
      const contentEl = getContentElement(el);
      const slottedContent = el.querySelector('div') as HTMLElement;

      expect(el.open).toBe(false);
      expect(contentEl.getAttribute('hidden')).toBe('until-found');
      expect(slottedContent.textContent).toContain('unique searchable text');
    });

    it('should remove hidden attribute after beforematch event opens panel', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div>Content to find</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await el.updateComplete;
      const contentEl = getContentElement(el);

      const beforeMatchEvent = new Event('beforematch', { bubbles: true });
      contentEl.dispatchEvent(beforeMatchEvent);
      await el.updateComplete;

      expect(el.open).toBe(true);
      expect(contentEl.hasAttribute('hidden')).toBe(false);

      el.toggle();
      await el.updateComplete;
      mockTransitionEvent(contentEl, 'end', 'grid-template-rows');
      await el.updateComplete;

      expect(el.open).toBe(false);
      expect(contentEl.getAttribute('hidden')).toBe('until-found');
    });
  });

  describe('animation type', () => {
    it('should set animation type via attribute', async () => {
      const screen = render(html`<forge-expansion-panel animation-type="none"></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expect(el.animationType).toBe('none');
    });

    it('should set animation type via property', async () => {
      const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expect(el.animationType).toBe('default');

      el.animationType = 'none';

      expect(el.animationType).toBe('none');
    });
  });

  describe('interactions', () => {
    it('should open when clicking header element', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const header = el.querySelector('button') as HTMLButtonElement;
      await task();
      const contentEl = getContentElement(el);

      await userEvent.click(header);

      expect(el.open).toBe(true);
      expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
      expect(contentEl.hasAttribute('hidden')).toBe(false);
    });

    it('should close when clicking header element', async () => {
      const screen = render(html`
        <forge-expansion-panel open>
          <button slot="header">Header</button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const header = el.querySelector('button') as HTMLButtonElement;
      await task();
      const contentEl = getContentElement(el);

      await userEvent.click(header);
      await task(ANIMATION_TIMEOUT);

      expect(el.open).toBe(false);
      expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(false);
      expect(contentEl.getAttribute('hidden')).toBe('until-found');
    });

    it('should dispatch toggle event when clicking header element', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const header = el.querySelector('button') as HTMLButtonElement;

      const toggleSpy = vi.fn();
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);

      await userEvent.click(header);

      expect(el.open).toBe(true);
      expect(toggleSpy).toHaveBeenCalledOnce();

      await userEvent.click(header);

      expect(el.open).toBe(false);
      expect(toggleSpy).toHaveBeenCalledTimes(2);
    });

    it('should not toggle when clicking header element if ignore attribute is set', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header" forge-ignore>Header</button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const header = el.querySelector('button') as HTMLButtonElement;

      const toggleSpy = vi.fn();
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);

      await userEvent.click(header);

      expect(el.open).toBe(false);
      expect(toggleSpy).not.toHaveBeenCalled();
    });

    it('should toggle when pressing enter key on header element', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const header = el.querySelector('button') as HTMLButtonElement;
      await task();
      const contentEl = getContentElement(el);

      const toggleSpy = vi.fn();
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);

      header.focus();
      await userEvent.keyboard('{Enter}');

      expect(el.open).toBe(true);
      expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
      expect(contentEl.hasAttribute('hidden')).toBe(false);
      expect(toggleSpy).toHaveBeenCalledOnce();
    });

    it('should toggle when pressing space key on header element', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const header = el.querySelector('button') as HTMLButtonElement;
      await task();
      const contentEl = getContentElement(el);

      const toggleSpy = vi.fn();
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);

      header.focus();
      await userEvent.keyboard(' ');

      expect(el.open).toBe(true);
      expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
      expect(contentEl.hasAttribute('hidden')).toBe(false);
      expect(toggleSpy).toHaveBeenCalledOnce();
    });

    it('should not toggle when clicking a descendant of an element with the ignore attribute', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <div slot="header" role="button" tabindex="0">
            Header
            <button forge-ignore><span id="label">Action</span></button>
          </div>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const label = el.querySelector('#label') as HTMLElement;

      await userEvent.click(label);

      expect(el.open).toBe(false);
    });

    it.each([
      { name: 'enter', key: '{Enter}' },
      { name: 'space', key: ' ' }
    ])('should activate a nested button without toggling when pressing $name key and the button has the ignore attribute', async ({ key }) => {
      const screen = render(html`
        <forge-expansion-panel>
          <div slot="header" role="button" tabindex="0">
            Header
            <button forge-ignore>Action</button>
          </div>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const nestedButton = el.querySelector('button') as HTMLButtonElement;
      const clickSpy = vi.fn();
      nestedButton.addEventListener('click', clickSpy);
      await task();

      nestedButton.focus();
      await userEvent.keyboard(key);

      expect(clickSpy).toHaveBeenCalledOnce();
      expect(el.open).toBe(false);
    });

    it.each([
      { name: 'enter', key: '{Enter}' },
      { name: 'space', key: ' ' }
    ])('should toggle once like a click when pressing $name key on a nested button without the ignore attribute', async ({ key }) => {
      const screen = render(html`
        <forge-expansion-panel>
          <div slot="header" role="button" tabindex="0">
            Header
            <button>Action</button>
          </div>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const nestedButton = el.querySelector('button') as HTMLButtonElement;
      const clickSpy = vi.fn();
      const toggleSpy = vi.fn();
      nestedButton.addEventListener('click', clickSpy);
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);
      await task();

      nestedButton.focus();
      await userEvent.keyboard(key);

      expect(clickSpy).toHaveBeenCalledOnce();
      expect(toggleSpy).toHaveBeenCalledOnce();
      expect(el.open).toBe(true);
    });

    it('should activate a header button with the ignore attribute when pressing enter key without toggling', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header" forge-ignore>Header</button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const header = el.querySelector('button') as HTMLButtonElement;
      const clickSpy = vi.fn();
      header.addEventListener('click', clickSpy);
      await task();

      header.focus();
      await userEvent.keyboard('{Enter}');

      expect(clickSpy).toHaveBeenCalledOnce();
      expect(el.open).toBe(false);
    });

    it('should stay open when clicking, pressing keys on, or typing in interactive content', async () => {
      const screen = render(html`
        <forge-expansion-panel open>
          <button slot="header">Header</button>
          <div>
            <input aria-label="Name" />
            <button id="content-button">Save</button>
          </div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const input = el.querySelector('input') as HTMLInputElement;
      const contentButton = el.querySelector('#content-button') as HTMLButtonElement;
      const clickSpy = vi.fn();
      const toggleSpy = vi.fn();
      contentButton.addEventListener('click', clickSpy);
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);
      await task();

      await userEvent.click(input);
      await userEvent.keyboard('a b');
      await userEvent.click(contentButton);
      contentButton.focus();
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');

      expect(input.value).toBe('a b');
      expect(clickSpy).toHaveBeenCalledTimes(3);
      expect(toggleSpy).not.toHaveBeenCalled();
      expect(el.open).toBe(true);
    });

    it.each([
      { name: 'enter', key: '{Enter}' },
      { name: 'space', key: ' ' }
    ])('should toggle when pressing $name key on a role=button element nested in the header', async ({ key }) => {
      const screen = render(html`
        <forge-expansion-panel>
          <div slot="header">
            <div role="button" tabindex="0">Header</div>
            <forge-open-icon></forge-open-icon>
          </div>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const toggle = el.querySelector('[role=button]') as HTMLElement;
      const toggleSpy = vi.fn();
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);
      await task();

      toggle.focus();
      await userEvent.keyboard(key);

      expect(el.open).toBe(true);
      expect(toggleSpy).toHaveBeenCalledOnce();
    });

    it('should allow typing a space in a nested input without toggling', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <div slot="header" role="button" tabindex="0">
            Header
            <input aria-label="Filter" />
          </div>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const input = el.querySelector('input') as HTMLInputElement;
      await task();

      input.focus();
      await userEvent.keyboard('a b');

      expect(input.value).toBe('a b');
      expect(el.open).toBe(false);
    });

    it('should dispatch toggle event when calling internal emulateUserToggle symbol method', async () => {
      const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      const toggleSpy = vi.fn();
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);

      el[emulateUserToggle](true);
      expect(toggleSpy).toHaveBeenCalledOnce();

      el[emulateUserToggle](false);
      expect(toggleSpy).toHaveBeenCalledTimes(2);
    });

    it('should dispatch toggle event when opened by a beforematch event', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">Header</button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await el.updateComplete;
      const contentEl = getContentElement(el);

      const toggleSpy = vi.fn();
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);

      contentEl.dispatchEvent(new Event('beforematch', { bubbles: true }));
      await el.updateComplete;

      expect(el.open).toBe(true);
      expect(toggleSpy).toHaveBeenCalledOnce();
      expect(toggleSpy).toHaveBeenCalledWith(expect.objectContaining({ detail: true }));
    });
  });

  describe('open icon', () => {
    it('should toggle internal open icon when toggled', async () => {
      const screen = render(html`
        <forge-expansion-panel>
          <button slot="header">
            <span>Header</span>
            <forge-open-icon></forge-open-icon>
          </button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const openIcon = el.querySelector('forge-open-icon') as IOpenIconComponent;

      expect(openIcon.open).toBe(false);

      el.toggle();
      await task();

      expect(openIcon.open).toBe(true);
    });

    it('should toggle external open icon when toggled', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-open-icon id="open-icon-id"></forge-open-icon>
          <forge-expansion-panel trigger="button-id" open-icon="open-icon-id">
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const openIcon = container.querySelector('#open-icon-id') as IOpenIconComponent;
      const trigger = container.querySelector('#button-id') as HTMLButtonElement;

      expect(openIcon.open).toBe(false);
      await userEvent.click(trigger);
      expect(openIcon.open).toBe(true);
    });

    it('should toggle trigger open icon when toggled', async () => {
      const screen = render(html`
        <div>
          <div role="button" id="button-id">
            <forge-open-icon id="open-icon-id"></forge-open-icon>
          </div>
          <forge-expansion-panel trigger="button-id">
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const openIcon = container.querySelector('#open-icon-id') as IOpenIconComponent;
      const trigger = container.querySelector('#button-id') as HTMLButtonElement;

      expect(openIcon.open).toBe(false);
      await userEvent.click(trigger);
      expect(openIcon.open).toBe(true);
    });

    it('should set open icon by reference', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-open-icon id="open-icon-id"></forge-open-icon>
          <forge-expansion-panel trigger="button-id">
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const openIcon = container.querySelector('#open-icon-id') as IOpenIconComponent;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();

      expansionPanel.openIconElement = openIcon;
      await task();
      expect(openIcon.open).toBe(false);
      await userEvent.click(trigger);
      expect(openIcon.open).toBe(true);
    });

    it('should sync open icon when openIconElement is set before connecting to DOM', async () => {
      const screen = render(html`<div></div>`);
      const container = screen.container.querySelector('div') as HTMLElement;

      const fragment = document.createElement('div');
      fragment.innerHTML = `
        <forge-open-icon></forge-open-icon>
        <forge-expansion-panel>
          <button slot="header"></button>
          <div></div>
        </forge-expansion-panel>
      `;
      const openIcon = fragment.querySelector('forge-open-icon')!;
      const panel = fragment.querySelector('forge-expansion-panel')!;
      const button = fragment.querySelector('button')!;

      panel.openIconElement = openIcon;

      container.append(openIcon, panel);
      await task();

      expect(openIcon.open).toBe(false);
      await userEvent.click(button);
      expect(openIcon.open).toBe(true);
    });

    it('should immediately sync open icon to panel open state', async () => {
      const screen = render(html`
        <div>
          <forge-open-icon id="open-icon-1"></forge-open-icon>
          <forge-open-icon id="open-icon-2"></forge-open-icon>
          <forge-expansion-panel open>
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div')!;
      const openIcon1 = container.querySelector('#open-icon-1') as OpenIconComponent;
      const openIcon2 = container.querySelector('#open-icon-2') as OpenIconComponent;
      const expansionPanel = container.querySelector('forge-expansion-panel')!;
      await task();

      //By ref
      expansionPanel.openIconElement = openIcon1;
      await task();
      expect(openIcon1.open).toBe(true);

      //By id
      expansionPanel.openIcon = 'open-icon-2';
      await task();
      expect(openIcon2.open).toBe(true);
    });
  });

  describe('nested panels', () => {
    it('should not toggle parent panel when child panel is toggled', async () => {
      const screen = render(html`
        <forge-expansion-panel open>
          <button slot="header">Header</button>
          <div>
            <forge-expansion-panel>
              <button slot="header">Header</button>
              <div>Content</div>
            </forge-expansion-panel>
          </div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();
      const contentEl = getContentElement(el);

      const childEl = el.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const childHeader = childEl.querySelector('button') as HTMLButtonElement;
      await task();
      const childContentEl = getContentElement(childEl);

      expect(el.open).toBe(true);
      expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
      expect(contentEl.hasAttribute('hidden')).toBe(false);

      expect(childEl.open).toBe(false);
      expect(childEl.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(false);
      expect(childContentEl.getAttribute('hidden')).toBe('until-found');

      await userEvent.click(childHeader);
      await task();

      expect(childEl.open).toBe(true);
      expect(childEl.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
      expect(childContentEl.hasAttribute('hidden')).toBe(false);

      expect(el.open).toBe(true);
      expect(el.hasAttribute(EXPANSION_PANEL_CONSTANTS.attributes.OPEN)).toBe(true);
      expect(contentEl.hasAttribute('hidden')).toBe(false);
    });
  });

  describe('linked groups', () => {
    it('should set name via attribute', async () => {
      const screen = render(html`<forge-expansion-panel name="group1"></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expect(el.name).toBe('group1');
      expect(el.hasAttribute('name')).toBe(true);
      expect(el.getAttribute('name')).toBe('group1');
    });

    it('should set name via property', async () => {
      const screen = render(html`<forge-expansion-panel></forge-expansion-panel>`);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expect(el.name).toBe('');

      el.name = 'group1';
      await task();

      expect(el.name).toBe('group1');
      expect(el.hasAttribute('name')).toBe(true);
      expect(el.getAttribute('name')).toBe('group1');
    });

    it('should close other panels in the same group when one opens', async () => {
      const screen = render(html`
        <div>
          <forge-expansion-panel name="group1">
            <button slot="header" id="button1">Header 1</button>
            <div>Content 1</div>
          </forge-expansion-panel>
          <forge-expansion-panel name="group1">
            <button slot="header" id="button2">Header 2</button>
            <div>Content 2</div>
          </forge-expansion-panel>
          <forge-expansion-panel name="group1">
            <button slot="header" id="button3">Header 3</button>
            <div>Content 3</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const panels = Array.from(container.querySelectorAll('forge-expansion-panel')) as ExpansionPanelComponent[];
      const [panel1, panel2, panel3] = panels;

      expect(panel1.open).toBe(false);
      expect(panel2.open).toBe(false);
      expect(panel3.open).toBe(false);

      panel1.open = true;
      await task();

      expect(panel1.open).toBe(true);
      expect(panel2.open).toBe(false);
      expect(panel3.open).toBe(false);

      panel2.open = true;
      await task();

      expect(panel1.open).toBe(false);
      expect(panel2.open).toBe(true);
      expect(panel3.open).toBe(false);

      panel3.open = true;
      await task();

      expect(panel1.open).toBe(false);
      expect(panel2.open).toBe(false);
      expect(panel3.open).toBe(true);
    });

    it('should not close panels in different groups', async () => {
      const screen = render(html`
        <div>
          <forge-expansion-panel name="group1">
            <button slot="header">Header 1</button>
            <div>Content 1</div>
          </forge-expansion-panel>
          <forge-expansion-panel name="group2">
            <button slot="header">Header 2</button>
            <div>Content 2</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const panels = Array.from(container.querySelectorAll('forge-expansion-panel')) as ExpansionPanelComponent[];
      const [panel1, panel2] = panels;

      panel1.open = true;
      await task();

      expect(panel1.open).toBe(true);
      expect(panel2.open).toBe(false);

      panel2.open = true;
      await task();

      expect(panel1.open).toBe(true);
      expect(panel2.open).toBe(true);
    });

    it('should not close panels without a name', async () => {
      const screen = render(html`
        <div>
          <forge-expansion-panel>
            <button slot="header">Header 1</button>
            <div>Content 1</div>
          </forge-expansion-panel>
          <forge-expansion-panel>
            <button slot="header">Header 2</button>
            <div>Content 2</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const panels = Array.from(container.querySelectorAll('forge-expansion-panel')) as ExpansionPanelComponent[];
      const [panel1, panel2] = panels;

      panel1.open = true;
      await task();

      expect(panel1.open).toBe(true);
      expect(panel2.open).toBe(false);

      panel2.open = true;
      await task();

      expect(panel1.open).toBe(true);
      expect(panel2.open).toBe(true);
    });

    it('should dispatch toggle events when closing linked panels', async () => {
      const screen = render(html`
        <div>
          <forge-expansion-panel name="group1">
            <button slot="header">Header 1</button>
            <div>Content 1</div>
          </forge-expansion-panel>
          <forge-expansion-panel name="group1">
            <button slot="header">Header 2</button>
            <div>Content 2</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const panels = Array.from(container.querySelectorAll('forge-expansion-panel')) as ExpansionPanelComponent[];
      const [panel1, panel2] = panels;

      const panel1ToggleSpy = vi.fn();
      const panel2ToggleSpy = vi.fn();
      panel1.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, panel1ToggleSpy);
      panel2.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, panel2ToggleSpy);

      panel1.open = true;
      await task();

      expect(panel1ToggleSpy).not.toHaveBeenCalled();
      expect(panel2ToggleSpy).not.toHaveBeenCalled();

      panel2.open = true;
      await task();

      expect(panel1ToggleSpy).toHaveBeenCalledOnce();
      expect(panel2ToggleSpy).not.toHaveBeenCalled();
      expect(panel1.open).toBe(false);
      expect(panel2.open).toBe(true);
    });

    it('should update linked group when name changes', async () => {
      const screen = render(html`
        <div>
          <forge-expansion-panel name="group1" open>
            <button slot="header">Header 1</button>
            <div>Content 1</div>
          </forge-expansion-panel>
          <forge-expansion-panel name="group2">
            <button slot="header">Header 2</button>
            <div>Content 2</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const panels = Array.from(container.querySelectorAll('forge-expansion-panel')) as ExpansionPanelComponent[];
      const [panel1, panel2] = panels;

      panel2.open = true;
      await task();

      expect(panel1.open).toBe(true);
      expect(panel2.open).toBe(true);

      panel2.name = 'group1';
      await task();

      expect(panel1.open).toBe(false);
      expect(panel2.open).toBe(true);
    });

    it('should handle multiple groups simultaneously', async () => {
      const screen = render(html`
        <div>
          <forge-expansion-panel name="group1">
            <button slot="header">Header 1</button>
            <div>Content 1</div>
          </forge-expansion-panel>
          <forge-expansion-panel name="group1">
            <button slot="header">Header 2</button>
            <div>Content 2</div>
          </forge-expansion-panel>
          <forge-expansion-panel name="group2">
            <button slot="header">Header 3</button>
            <div>Content 3</div>
          </forge-expansion-panel>
          <forge-expansion-panel name="group2">
            <button slot="header">Header 4</button>
            <div>Content 4</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const panels = Array.from(container.querySelectorAll('forge-expansion-panel')) as ExpansionPanelComponent[];
      const [panel1, panel2, panel3, panel4] = panels;

      panel1.open = true;
      panel3.open = true;
      await task();

      expect(panel1.open).toBe(true);
      expect(panel2.open).toBe(false);
      expect(panel3.open).toBe(true);
      expect(panel4.open).toBe(false);

      panel2.open = true;
      await task();

      expect(panel1.open).toBe(false);
      expect(panel2.open).toBe(true);
      expect(panel3.open).toBe(true);
      expect(panel4.open).toBe(false);

      panel4.open = true;
      await task();

      expect(panel1.open).toBe(false);
      expect(panel2.open).toBe(true);
      expect(panel3.open).toBe(false);
      expect(panel4.open).toBe(true);
    });

    it('should not close already closed panels in the group', async () => {
      const screen = render(html`
        <div>
          <forge-expansion-panel name="group1">
            <button slot="header">Header 1</button>
            <div>Content 1</div>
          </forge-expansion-panel>
          <forge-expansion-panel name="group1">
            <button slot="header">Header 2</button>
            <div>Content 2</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const panels = Array.from(container.querySelectorAll('forge-expansion-panel')) as ExpansionPanelComponent[];
      const [panel1, panel2] = panels;

      const panel1ToggleSpy = vi.fn();
      panel1.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, panel1ToggleSpy);

      expect(panel1.open).toBe(false);
      expect(panel2.open).toBe(false);

      panel2.open = true;
      await task();

      expect(panel1ToggleSpy).not.toHaveBeenCalled();
      expect(panel1.open).toBe(false);
      expect(panel2.open).toBe(true);
    });

    it('should not affect self when opening', async () => {
      const screen = render(html`
        <div>
          <forge-expansion-panel name="group1">
            <button slot="header">Header 1</button>
            <div>Content 1</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const panel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      panel.open = true;
      await task();

      expect(panel.open).toBe(true);
    });
  });

  describe('trigger', () => {
    it('should be toggled by nested trigger', async () => {
      const screen = render(html`
        <div>
          <forge-expansion-panel trigger="button-id">
            <button id="button-id"></button>
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();

      trigger.click();
      expect(expansionPanel.open).toBe(true);
      trigger.click();
      expect(expansionPanel.open).toBe(false);
    });

    it('should be toggled by external trigger', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-expansion-panel trigger="button-id">
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(true);
      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(false);
    });

    it.each([
      { name: 'enter', key: '{Enter}' },
      { name: 'space', key: ' ' }
    ])('should toggle when pressing $name key on trigger', async ({ key }) => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-expansion-panel trigger="button-id">
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLButtonElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const toggleSpy = vi.fn();
      expansionPanel.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);
      await task();

      trigger.focus();
      await userEvent.keyboard(key);

      expect(expansionPanel.open).toBe(true);
      expect(toggleSpy).toHaveBeenCalledOnce();
    });

    it.each([
      { name: 'enter', key: '{Enter}' },
      { name: 'space', key: ' ' }
    ])('should activate a button nested in the trigger without toggling when pressing $name key and the button has the ignore attribute', async ({ key }) => {
      const screen = render(html`
        <div>
          <div id="trigger-id" role="button" tabindex="0">
            Toggle
            <button forge-ignore>Action</button>
          </div>
          <forge-expansion-panel trigger="trigger-id">
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const nestedButton = container.querySelector('button') as HTMLButtonElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const clickSpy = vi.fn();
      nestedButton.addEventListener('click', clickSpy);
      await task();

      nestedButton.focus();
      await userEvent.keyboard(key);

      expect(clickSpy).toHaveBeenCalledOnce();
      expect(expansionPanel.open).toBe(false);
    });

    it.each([
      { name: 'enter', key: '{Enter}' },
      { name: 'space', key: ' ' }
    ])('should toggle once when pressing $name key on a forge-button trigger', async ({ key }) => {
      const screen = render(html`
        <div>
          <forge-button id="button-id">Toggle</forge-button>
          <forge-expansion-panel trigger="button-id">
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const toggleSpy = vi.fn();
      expansionPanel.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);
      await task();

      trigger.focus();
      await userEvent.keyboard(key);
      await task();

      expect(expansionPanel.open).toBe(true);
      expect(toggleSpy).toHaveBeenCalledOnce();
    });

    it.each([
      { name: 'enter', key: '{Enter}' },
      { name: 'space', key: ' ' }
    ])('should toggle once when pressing $name key on a forge-button in the header slot', async ({ key }) => {
      const screen = render(html`
        <forge-expansion-panel>
          <forge-button slot="header">Toggle</forge-button>
          <div>Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const header = el.querySelector('forge-button') as HTMLElement;
      const toggleSpy = vi.fn();
      el.addEventListener(EXPANSION_PANEL_CONSTANTS.events.TOGGLE, toggleSpy);
      await task();

      header.focus();
      await userEvent.keyboard(key);
      await task();

      expect(el.open).toBe(true);
      expect(toggleSpy).toHaveBeenCalledOnce();
    });

    it('should toggle from the keyboard after the trigger was clicked programmatically', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-expansion-panel trigger="button-id">
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLButtonElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      await task();

      trigger.click();
      expect(expansionPanel.open).toBe(true);

      trigger.focus();
      await userEvent.keyboard('{Enter}');

      expect(expansionPanel.open).toBe(false);
    });

    it('should manage ARIA attributes of trigger button', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-expansion-panel trigger="button-id">
            <div id="content">Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const content = container.querySelector('#content') as HTMLElement;
      await task();

      expect(trigger.getAttribute('aria-controls')).not.toBeNull();
      expect(trigger.getAttribute('aria-controls')).toBe(content.getAttribute('id'));
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expansionPanel.open = true;
      await task();
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expansionPanel.open = false;
      await task();
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expansionPanel.remove();
      expect(trigger.getAttribute('aria-controls')).toBeNull();
      expect(trigger.getAttribute('aria-expanded')).toBeNull();
    });

    it('should not overwrite existing id of slotted content', async () => {
      const screen = render(html`
        <forge-expansion-panel trigger="button-id">
          <button slot="header" id="button-id"></button>
          <div id="foo">Content</div>
        </forge-expansion-panel>
      `);
      const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const button = el.querySelector('button') as HTMLElement;
      const content = el.querySelector('#foo') as HTMLElement;
      await task();

      expect(content.getAttribute('id')).toBe('foo');
      expect(button.getAttribute('aria-controls')).toBe(content.getAttribute('id'));
    });

    it('should update old and new triggers on trigger change', async () => {
      const screen = render(html`
        <div>
          <button id="button-id1"></button>
          <button id="button-id2"></button>
          <forge-expansion-panel trigger="button-id1">
            <div id="content">Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger1 = container.querySelector('#button-id1') as HTMLElement;
      const trigger2 = container.querySelector('#button-id2') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const content = container.querySelector('#content') as HTMLElement;
      await task();

      await userEvent.click(trigger1);
      expect(expansionPanel.open).toBe(true);

      expansionPanel.trigger = 'button-id2';
      await task();
      expect(trigger1.getAttribute('aria-controls')).toBeNull();
      expect(trigger1.getAttribute('aria-expanded')).toBeNull();
      await userEvent.click(trigger1);
      expect(expansionPanel.open).toBe(true);
      expect(trigger2.getAttribute('aria-controls')).not.toBeNull();
      expect(trigger2.getAttribute('aria-controls')).toBe(content.getAttribute('id'));
      expect(trigger2.getAttribute('aria-expanded')).toBe('true');
      await userEvent.click(trigger2);
      await task();
      expect(trigger2.getAttribute('aria-expanded')).toBe('false');
      expect(expansionPanel.open).toBe(false);
    });

    it('should update trigger aria on content change', async () => {
      const screen = render(html`
        <div>
          <div>
            <button id="button-id"></button>
            <forge-expansion-panel trigger="button-id">
              <div id="content1">Content 1</div>
            </forge-expansion-panel>
          </div>
          <div id="content2">Content 2</div>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const content1 = container.querySelector('#content1') as HTMLElement;
      const content2 = container.querySelector('#content2') as HTMLElement;
      await task();

      expect(trigger.getAttribute('aria-controls')).toBe(content1.getAttribute('id'));
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      content1.remove();
      await task();
      expect(trigger.getAttribute('aria-controls')).toBeNull();
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expansionPanel.appendChild(content2);
      await task();
      expect(trigger.getAttribute('aria-controls')).toBe(content2.getAttribute('id'));
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    it('should set trigger by element reference', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-expansion-panel>
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expansionPanel.triggerElement = trigger;
      await task();
      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(true);
      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(false);
    });

    it('should handle null trigger element reference', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-expansion-panel>
            <div>Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expansionPanel.triggerElement = null;
      await task();

      expansionPanel.triggerElement = trigger;
      await task();
      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(true);
      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(false);

      expansionPanel.triggerElement = null;
      await task();
      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(false);
    });

    it('should not error if no slotted content', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-expansion-panel trigger="button-id"></forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(true);
      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(false);
    });

    it('should handle trigger element not found by id', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-expansion-panel trigger="foo"></forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger = container.querySelector('#button-id') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(false);

      expansionPanel.trigger = 'button-id';
      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(true);
      await userEvent.click(trigger);
      expect(expansionPanel.open).toBe(false);
    });

    it('should remove a disconnected triggerElement', async () => {
      const screen = render(html`
        <div>
          <button id="button-id1"></button>
          <button id="button-id2"></button>
          <forge-expansion-panel>
            <div id="content">Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const trigger2 = container.querySelector('#button-id2') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;

      expansionPanel.triggerElement = trigger2;
      await task();

      trigger2.click();
      expect(expansionPanel.open).toBe(true);
      trigger2.click();
      expect(expansionPanel.open).toBe(false);

      container.querySelector('#button-id2')!.remove();
      expansionPanel.triggerElement = null;
      await task();
      expansionPanel.triggerElement = trigger2;
      await task();
      trigger2.click();
      expect(expansionPanel.open).toBe(false);
      expect(trigger2.getAttribute('aria-controls')).toBeNull();
    });

    it('should remove triggerElement on disconnect', async () => {
      const screen = render(html`
        <div>
          <button id="button-id"></button>
          <forge-expansion-panel trigger="button-id">
            <div id="content">Content</div>
          </forge-expansion-panel>
        </div>
      `);
      const container = screen.container.querySelector('div') as HTMLElement;
      const expansionPanel = container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
      const button = container.querySelector('#button-id') as HTMLElement;
      await task();

      expect(button.getAttribute('aria-controls')).not.toBeNull();
      expansionPanel.remove();
      expect(button.getAttribute('aria-controls')).toBeNull();
    });
  });

  function getContentElement(el: ExpansionPanelComponent): HTMLElement {
    return el.shadowRoot?.querySelector(EXPANSION_PANEL_CONSTANTS.selectors.CONTENT) as HTMLElement;
  }

  function mockTransitionEvent(element: HTMLElement, type: 'start' | 'end', propertyName: string): void {
    const event = new TransitionEvent(`transition${type}`, {
      propertyName
    });
    element.dispatchEvent(event);
  }
});

describe('Expansion panel with reduced motion', () => {
  afterEach(async () => {
    await emulateReducedMotion(false);
  });

  it('should fade content in without animating its height when reduced motion is preferred', async () => {
    await emulateReducedMotion(true);
    const screen = render(html`
      <forge-expansion-panel>
        <button slot="header">Header</button>
        <div style="height: 100px;">Content</div>
      </forge-expansion-panel>
    `);
    const el = screen.container.querySelector('forge-expansion-panel') as ExpansionPanelComponent;
    await el.updateComplete;
    await frame();
    await frame();

    el.open = true;
    await el.updateComplete;
    await frame();
    const root = el.shadowRoot as ShadowRoot;

    expect(getMovementAnimations(root)).toEqual([]);
    expect(root.getAnimations().some(animation => animation instanceof CSSTransition && animation.transitionProperty === 'opacity')).toBe(true);
  });
});
