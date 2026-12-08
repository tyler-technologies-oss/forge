import { describe, it, expect } from 'vitest';
import { render } from 'vitest-browser-lit';
import { html, nothing } from 'lit';
import { getShadowElement } from '@tylertech/forge-core';
import { frame } from '../core/utils/utils.js';
import { LANDING_PAGE_LAYOUT_CONSTANTS } from './landing-page-layout-constants.js';
import { LandingPageLayoutComponent, type ILandingPageLayoutComponent } from './landing-page-layout.js';

import './landing-page-layout.js';

const LARGE_IMAGE_URL = 'https://example.com/large.jpg';
const SMALL_IMAGE_URL = 'https://example.com/small.jpg';

const SLOT_NAMES = ['image', 'secondary-title', 'main-title', 'action', 'announcements', 'top', 'left', 'center', 'right', 'body-footer', 'footer'];

const PART_NAMES = [
  'root',
  'container',
  'header',
  'header-background',
  'header-body',
  'header-body-left',
  'header-body-right',
  'header-welcome',
  'header-actions',
  'body',
  'body-top',
  'body-left',
  'body-center',
  'body-right',
  'body-footer',
  'footer'
];

interface IFixtureConfig {
  mode?: string;
  alignment?: string;
  size?: string;
  imageUrlLarge?: string;
  imageUrlSmall?: string;
  hasAnnouncements?: boolean;
  hasTop?: boolean;
  hasImage?: boolean;
}

describe('Landing Page Layout', () => {
  it('should render a shadow root', async () => {
    const el = await createFixture();

    expect(el.shadowRoot).not.toBeNull();
    expect(el).toBeInstanceOf(LandingPageLayoutComponent);
  });

  it('should expose every part', async () => {
    const el = await createFixture();

    for (const part of PART_NAMES) {
      expect(getShadowElement(el, `[part="${part}"]`), `part "${part}"`).toBeTruthy();
    }
  });

  it('should be accessible', async () => {
    const el = await createFixture();

    await expect(el).toBeAccessible();
  });

  it('should be accessible with a background image', async () => {
    const el = await createFixture({ imageUrlLarge: LARGE_IMAGE_URL, imageUrlSmall: SMALL_IMAGE_URL });

    await expect(el).toBeAccessible();
  });

  it('should hide the header background from assistive technology', async () => {
    const el = await createFixture();

    expect(getShadowElement(el, '[part="header-background"]').getAttribute('aria-hidden')).toBe('true');
  });

  describe('default properties', () => {
    it('should have expected defaults', async () => {
      const el = await createEmptyFixture();

      expect(el.mode).toBe('two-third');
      expect(el.alignment).toBe('center');
      expect(el.size).toBe('normal');
      expect(el.imageUrlLarge).toBe('');
      expect(el.imageUrlSmall).toBe('');
    });

    it('should not reflect properties to attributes', async () => {
      const el = await createEmptyFixture();

      expect(el.hasAttribute('mode')).toBe(false);
      expect(el.hasAttribute('alignment')).toBe(false);
      expect(el.hasAttribute('size')).toBe(false);
      expect(el.hasAttribute('image-url-large')).toBe(false);
      expect(el.hasAttribute('image-url-small')).toBe(false);
    });
  });

  describe('properties', () => {
    it('should set mode via attribute', async () => {
      const el = await createFixture();

      el.setAttribute('mode', 'three');
      await el.updateComplete;

      expect(el.mode).toBe('three');
    });

    it('should set alignment via attribute', async () => {
      const el = await createFixture();

      el.setAttribute('alignment', 'left');
      await el.updateComplete;

      expect(el.alignment).toBe('left');
    });

    it('should set size via attribute', async () => {
      const el = await createFixture();

      el.setAttribute('size', 'wide');
      await el.updateComplete;

      expect(el.size).toBe('wide');
    });

    it('should set image URLs via attribute', async () => {
      const el = await createFixture();

      el.setAttribute('image-url-large', LARGE_IMAGE_URL);
      el.setAttribute('image-url-small', SMALL_IMAGE_URL);
      await el.updateComplete;

      expect(el.imageUrlLarge).toBe(LARGE_IMAGE_URL);
      expect(el.imageUrlSmall).toBe(SMALL_IMAGE_URL);
    });
  });

  describe('slots', () => {
    it('should render every slot', async () => {
      const el = await createFixture();

      for (const name of SLOT_NAMES) {
        expect(getSlot(el, name), `slot "${name}"`).toBeTruthy();
      }
    });

    it('should project content into the header and body slots', async () => {
      const el = await createFixture();

      for (const name of ['secondary-title', 'main-title', 'action', 'left', 'center', 'right', 'body-footer', 'footer']) {
        expect(getSlot(el, name).assignedNodes().length, `slot "${name}"`).toBeGreaterThan(0);
      }
    });
  });

  describe('empty-announcements state', () => {
    it('should apply empty-announcements when the announcements slot is empty', async () => {
      const el = await createFixture();

      expect(el.matches(':state(empty-announcements)')).toBe(true);
    });

    it('should not apply empty-announcements when the announcements slot has content', async () => {
      const el = await createFixture({ hasAnnouncements: true });

      expect(el.matches(':state(empty-announcements)')).toBe(false);
    });

    it('should remove empty-announcements when announcements content is added', async () => {
      const el = await createFixture();

      el.appendChild(createSlottedElement('announcements'));
      await frame();

      expect(el.matches(':state(empty-announcements)')).toBe(false);
    });

    it('should apply empty-announcements when announcements content is removed', async () => {
      const el = await createFixture({ hasAnnouncements: true });

      el.querySelector('[slot="announcements"]')?.remove();
      await frame();

      expect(el.matches(':state(empty-announcements)')).toBe(true);
    });
  });

  describe('body-only state', () => {
    it('should apply body-only when the top slot is empty', async () => {
      const el = await createFixture();

      expect(el.matches(':state(body-only)')).toBe(true);
    });

    it('should not apply body-only when the top slot has content', async () => {
      const el = await createFixture({ hasTop: true });

      expect(el.matches(':state(body-only)')).toBe(false);
    });

    it('should remove body-only when top content is added', async () => {
      const el = await createFixture();

      el.appendChild(createSlottedElement('top'));
      await frame();

      expect(el.matches(':state(body-only)')).toBe(false);
    });

    it('should apply body-only when top content is removed', async () => {
      const el = await createFixture({ hasTop: true });

      el.querySelector('[slot="top"]')?.remove();
      await frame();

      expect(el.matches(':state(body-only)')).toBe(true);
    });
  });

  describe('has-image state', () => {
    it('should not apply has-image without an image', async () => {
      const el = await createFixture();

      expect(el.matches(':state(has-image)')).toBe(false);
    });

    it('should apply has-image when imageUrlLarge is set', async () => {
      const el = await createFixture({ imageUrlLarge: LARGE_IMAGE_URL });

      expect(el.matches(':state(has-image)')).toBe(true);
    });

    it('should apply has-image when imageUrlSmall is set', async () => {
      const el = await createFixture({ imageUrlSmall: SMALL_IMAGE_URL });

      expect(el.matches(':state(has-image)')).toBe(true);
    });

    it('should apply has-image when an image is slotted', async () => {
      const el = await createFixture({ hasImage: true });

      expect(el.matches(':state(has-image)')).toBe(true);
    });

    it('should apply has-image when imageUrlLarge is set after render', async () => {
      const el = await createFixture();

      el.imageUrlLarge = LARGE_IMAGE_URL;
      await el.updateComplete;

      expect(el.matches(':state(has-image)')).toBe(true);
    });
  });

  describe('mode state', () => {
    it('should apply mode-two-third by default', async () => {
      const el = await createEmptyFixture();

      expect(el.matches(':state(mode-two-third)')).toBe(true);
      expect(el.matches(':state(mode-equal)')).toBe(false);
      expect(el.matches(':state(mode-three)')).toBe(false);
      expect(el.matches(':state(mode-single)')).toBe(false);
    });

    it.each(['equal', 'three', 'single'])('should apply mode-%s when mode is %s', async mode => {
      const el = await createFixture({ mode });

      expect(el.matches(`:state(mode-${mode})`)).toBe(true);
      expect(el.matches(':state(mode-two-third)')).toBe(false);
    });

    it('should update the mode state when mode changes', async () => {
      const el = await createFixture();

      el.mode = 'three';
      await el.updateComplete;

      expect(el.matches(':state(mode-three)')).toBe(true);
      expect(el.matches(':state(mode-two-third)')).toBe(false);
    });
  });

  describe('alignment state', () => {
    it('should apply alignment-center by default', async () => {
      const el = await createEmptyFixture();

      expect(el.matches(':state(alignment-center)')).toBe(true);
      expect(el.matches(':state(alignment-left)')).toBe(false);
    });

    it('should apply alignment-left when alignment is left', async () => {
      const el = await createFixture({ alignment: 'left' });

      expect(el.matches(':state(alignment-left)')).toBe(true);
      expect(el.matches(':state(alignment-center)')).toBe(false);
    });

    it('should update the alignment state when alignment changes', async () => {
      const el = await createFixture();

      el.alignment = 'left';
      await el.updateComplete;

      expect(el.matches(':state(alignment-left)')).toBe(true);
      expect(el.matches(':state(alignment-center)')).toBe(false);
    });
  });

  describe('size state', () => {
    it('should apply size-normal by default', async () => {
      const el = await createEmptyFixture();

      expect(el.matches(':state(size-normal)')).toBe(true);
      expect(el.matches(':state(size-wide)')).toBe(false);
    });

    it('should apply size-wide when size is wide', async () => {
      const el = await createFixture({ size: 'wide' });

      expect(el.matches(':state(size-wide)')).toBe(true);
      expect(el.matches(':state(size-normal)')).toBe(false);
    });

    it('should update the size state when size changes', async () => {
      const el = await createFixture();

      el.size = 'wide';
      await el.updateComplete;

      expect(el.matches(':state(size-wide)')).toBe(true);
      expect(el.matches(':state(size-normal)')).toBe(false);
    });
  });

  describe('background image', () => {
    it('should not render a picture without image URLs', async () => {
      const el = await createFixture();

      expect(getPicture(el)).toBeNull();
    });

    it('should render a large screen source for imageUrlLarge', async () => {
      const el = await createFixture({ imageUrlLarge: LARGE_IMAGE_URL });
      const source = getPicture(el)?.querySelector<HTMLSourceElement>(`source[media="${LANDING_PAGE_LAYOUT_CONSTANTS.media.LARGE}"]`);

      expect(source?.srcset).toBe(LARGE_IMAGE_URL);
    });

    it('should render a small screen source for imageUrlSmall', async () => {
      const el = await createFixture({ imageUrlSmall: SMALL_IMAGE_URL });
      const source = getPicture(el)?.querySelector<HTMLSourceElement>(`source[media="${LANDING_PAGE_LAYOUT_CONSTANTS.media.SMALL}"]`);

      expect(source?.srcset).toBe(SMALL_IMAGE_URL);
    });

    it('should render both sources and a fallback image when both URLs are set', async () => {
      const el = await createFixture({ imageUrlLarge: LARGE_IMAGE_URL, imageUrlSmall: SMALL_IMAGE_URL });
      const picture = getPicture(el);

      expect(picture?.querySelectorAll('source').length).toBe(2);
      expect(picture?.querySelector('img')?.getAttribute('src')).toBe(LARGE_IMAGE_URL);
    });

    it('should fall back to imageUrlSmall for the image src when imageUrlLarge is not set', async () => {
      const el = await createFixture({ imageUrlSmall: SMALL_IMAGE_URL });

      expect(getPicture(el)?.querySelector('img')?.getAttribute('src')).toBe(SMALL_IMAGE_URL);
    });

    it('should render a picture when an image URL is set after render', async () => {
      const el = await createFixture();

      el.imageUrlLarge = LARGE_IMAGE_URL;
      await el.updateComplete;

      expect(getPicture(el)).toBeTruthy();
    });

    it('should assign a direct child img to the image slot', async () => {
      const el = await createFixture({ hasImage: true });
      const img = el.querySelector('img');

      expect(img?.getAttribute('slot')).toBe('image');
      expect(getSlot(el, 'image').assignedElements()).toContain(img);
    });

    it('should assign a direct child img added after render to the image slot', async () => {
      const el = await createFixture();
      const img = document.createElement('img');
      img.alt = '';

      el.appendChild(img);
      await frame();

      expect(img.getAttribute('slot')).toBe('image');
      expect(getSlot(el, 'image').assignedElements()).toContain(img);
      expect(el.matches(':state(has-image)')).toBe(true);
    });
  });
});

async function createFixture({
  mode = 'two-third',
  alignment = 'center',
  size = 'normal',
  imageUrlLarge = '',
  imageUrlSmall = '',
  hasAnnouncements = false,
  hasTop = false,
  hasImage = false
}: IFixtureConfig = {}): Promise<ILandingPageLayoutComponent> {
  const screen = render(html`
    <forge-landing-page-layout mode=${mode} alignment=${alignment} size=${size} image-url-large=${imageUrlLarge} image-url-small=${imageUrlSmall}>
      <span slot="secondary-title">Welcome</span>
      <h1 slot="main-title">Main Title</h1>
      <button slot="action">Action</button>
      ${hasAnnouncements ? html`<div slot="announcements">Announcements</div>` : nothing} ${hasTop ? html`<div slot="top">Top content</div>` : nothing}
      <div slot="left">Left content</div>
      <div slot="center">Center content</div>
      <div slot="right">Right content</div>
      <div slot="body-footer">Body footer</div>
      <div slot="footer">Footer</div>
      ${hasImage ? html`<img src="https://example.com/img.jpg" alt="" />` : nothing}
    </forge-landing-page-layout>
  `);
  const el = screen.container.querySelector('forge-landing-page-layout') as ILandingPageLayoutComponent;
  await el.updateComplete;
  return el;
}

async function createEmptyFixture(): Promise<ILandingPageLayoutComponent> {
  const screen = render(html`<forge-landing-page-layout></forge-landing-page-layout>`);
  const el = screen.container.querySelector('forge-landing-page-layout') as ILandingPageLayoutComponent;
  await el.updateComplete;
  return el;
}

function createSlottedElement(slot: string): HTMLDivElement {
  const el = document.createElement('div');
  el.slot = slot;
  el.textContent = slot;
  return el;
}

function getSlot(el: ILandingPageLayoutComponent, name: string): HTMLSlotElement {
  return getShadowElement(el, `slot[name="${name}"]`) as HTMLSlotElement;
}

function getPicture(el: ILandingPageLayoutComponent): HTMLPictureElement | null {
  return el.shadowRoot?.querySelector('[part="header-background-picture"]') ?? null;
}
