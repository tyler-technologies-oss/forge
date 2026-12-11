import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import type { TimeInputComponent } from '../time-input/time-input.js';
import type { TimeRangeInputComponent } from './time-range-input.js';

import './time-range-input.js';

interface Setup {
  el: TimeRangeInputComponent;
  min: TimeInputComponent;
  max: TimeInputComponent;
}

const setup = async (
  template = html`
    <forge-time-range-input label="Hours">
      <forge-time-input slot="min" aria-label="Start"></forge-time-input>
      <forge-time-input slot="max" aria-label="End"></forge-time-input>
    </forge-time-range-input>
  `
): Promise<Setup> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-time-range-input') as TimeRangeInputComponent;
  const min = el.minInput as TimeInputComponent;
  const max = el.maxInput as TimeInputComponent;
  await Promise.all([el.updateComplete, min.updateComplete, max.updateComplete]);
  return { el, min, max };
};

const settle = async ({ el, min, max }: Setup): Promise<void> => {
  await el.updateComplete;
  await Promise.all([min.updateComplete, max.updateComplete]);
  await el.updateComplete;
};

describe('TimeRangeInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should default the format', () => {
    const el = document.createElement('forge-time-range-input') as TimeRangeInputComponent;
    expect(el.format).toBe('hh:mm a');
  });

  it('should have a group role', async () => {
    const { el } = await setup();
    expect(el.getAttribute('role')).toBe('group');
  });

  it('should keep the default format of the inputs when the format is unset', async () => {
    const { min, max } = await setup();
    expect(min.format).toBe('hh:mm a');
    expect(max.format).toBe('hh:mm a');
  });

  it('should apply the format to both inputs', async () => {
    const ctx = await setup();
    ctx.el.format = 'HH:mm';
    await settle(ctx);
    expect(ctx.min.format).toBe('HH:mm');
    expect(ctx.max.format).toBe('HH:mm');
  });

  it('should apply the format set as an attribute', async () => {
    const { min, max } = await setup(html`
      <forge-time-range-input format="HH:mm">
        <forge-time-input slot="min"></forge-time-input>
        <forge-time-input slot="max"></forge-time-input>
      </forge-time-range-input>
    `);
    expect(min.format).toBe('HH:mm');
    expect(max.format).toBe('HH:mm');
  });

  it('should restore the format of an input when the range returns to the default', async () => {
    const ctx = await setup(html`
      <forge-time-range-input>
        <forge-time-input slot="min" format="HH:mm"></forge-time-input>
        <forge-time-input slot="max"></forge-time-input>
      </forge-time-range-input>
    `);
    expect(ctx.min.format).toBe('HH:mm');
    ctx.el.format = 'HH:mm:ss';
    await settle(ctx);
    expect(ctx.min.format).toBe('HH:mm:ss');
    ctx.el.format = 'hh:mm a';
    await settle(ctx);
    expect(ctx.min.format).toBe('HH:mm');
    expect(ctx.max.format).toBe('hh:mm a');
  });

  it('should apply shared properties to both inputs', async () => {
    const ctx = await setup();
    ctx.el.disabled = true;
    ctx.el.required = true;
    ctx.el.density = 'large';
    await settle(ctx);
    for (const input of [ctx.min, ctx.max]) {
      expect(input.disabled).toBe(true);
      expect(input.required).toBe(true);
      expect(input.density).toBe('large');
    }
  });

  it('should be invalid when the end is before the start', async () => {
    const ctx = await setup();
    ctx.min.valueAsDate = new Date(2026, 0, 5, 17, 45);
    ctx.max.valueAsDate = new Date(2026, 0, 5, 9, 30);
    await settle(ctx);
    expect(ctx.el.checkValidity()).toBe(false);
    expect(ctx.el.validationMessage).toBe('The end time must not be before the start time.');
  });

  it('should be valid when the end is after the start', async () => {
    const ctx = await setup();
    ctx.min.valueAsDate = new Date(2026, 0, 5, 9, 30);
    ctx.max.valueAsDate = new Date(2026, 0, 5, 17, 45);
    await settle(ctx);
    expect(ctx.el.checkValidity()).toBe(true);
  });

  it('should be valid when only one value is set', async () => {
    const ctx = await setup();
    ctx.min.valueAsDate = new Date(2026, 0, 5, 17, 45);
    await settle(ctx);
    expect(ctx.el.checkValidity()).toBe(true);
  });

  it('should submit both values under its name', async () => {
    const screen = render(html`
      <form>
        <forge-time-range-input name="range">
          <forge-time-input slot="min"></forge-time-input>
          <forge-time-input slot="max"></forge-time-input>
        </forge-time-range-input>
      </form>
    `);
    const el = screen.container.querySelector('forge-time-range-input') as TimeRangeInputComponent;
    const min = el.minInput as TimeInputComponent;
    const max = el.maxInput as TimeInputComponent;
    await Promise.all([el.updateComplete, min.updateComplete, max.updateComplete]);
    min.valueAsDate = new Date(2026, 0, 5, 9, 30);
    max.valueAsDate = new Date(2026, 0, 5, 17, 45);
    await Promise.all([min.updateComplete, max.updateComplete]);
    await el.updateComplete;
    await new Promise(resolve => setTimeout(resolve));
    const data = new FormData(screen.container.querySelector('form') as HTMLFormElement);
    expect(data.get('range-min')).toBe(min.value);
    expect(data.get('range-max')).toBe(max.value);
    expect(min.value).not.toBe('');
  });
});
