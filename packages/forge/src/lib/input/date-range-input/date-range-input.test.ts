import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import type { DateInputComponent } from '../date-input/date-input.js';
import type { DateRangeInputComponent } from './date-range-input.js';

import './date-range-input.js';

interface Setup {
  el: DateRangeInputComponent;
  min: DateInputComponent;
  max: DateInputComponent;
}

const setup = async (
  template = html`
    <forge-date-range-input label="Dates">
      <forge-date-input slot="min" aria-label="Start"></forge-date-input>
      <forge-date-input slot="max" aria-label="End"></forge-date-input>
    </forge-date-range-input>
  `
): Promise<Setup> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-date-range-input') as DateRangeInputComponent;
  const min = el.minInput as DateInputComponent;
  const max = el.maxInput as DateInputComponent;
  await Promise.all([el.updateComplete, min.updateComplete, max.updateComplete]);
  return { el, min, max };
};

const settle = async ({ el, min, max }: Setup): Promise<void> => {
  await el.updateComplete;
  await Promise.all([min.updateComplete, max.updateComplete]);
  await el.updateComplete;
};

describe('DateRangeInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should default the format', () => {
    const el = document.createElement('forge-date-range-input') as DateRangeInputComponent;
    expect(el.format).toBe('MM/dd/yyyy');
  });

  it('should have a group role', async () => {
    const { el } = await setup();
    expect(el.getAttribute('role')).toBe('group');
  });

  it('should keep the default format of the inputs when the format is unset', async () => {
    const { min, max } = await setup();
    expect(min.format).toBe('MM/dd/yyyy');
    expect(max.format).toBe('MM/dd/yyyy');
  });

  it('should apply the format to both inputs', async () => {
    const ctx = await setup();
    ctx.el.format = 'yyyy-MM-dd';
    await settle(ctx);
    expect(ctx.min.format).toBe('yyyy-MM-dd');
    expect(ctx.max.format).toBe('yyyy-MM-dd');
  });

  it('should apply the format set as an attribute', async () => {
    const { min, max } = await setup(html`
      <forge-date-range-input format="yyyy-MM-dd">
        <forge-date-input slot="min"></forge-date-input>
        <forge-date-input slot="max"></forge-date-input>
      </forge-date-range-input>
    `);
    expect(min.format).toBe('yyyy-MM-dd');
    expect(max.format).toBe('yyyy-MM-dd');
  });

  it('should restore the format of an input when the range returns to the default', async () => {
    const ctx = await setup(html`
      <forge-date-range-input>
        <forge-date-input slot="min" format="yyyy-MM-dd"></forge-date-input>
        <forge-date-input slot="max"></forge-date-input>
      </forge-date-range-input>
    `);
    expect(ctx.min.format).toBe('yyyy-MM-dd');
    ctx.el.format = 'dd/MM/yyyy';
    await settle(ctx);
    expect(ctx.min.format).toBe('dd/MM/yyyy');
    ctx.el.format = 'MM/dd/yyyy';
    await settle(ctx);
    expect(ctx.min.format).toBe('yyyy-MM-dd');
    expect(ctx.max.format).toBe('MM/dd/yyyy');
  });

  it('should apply shared properties to both inputs', async () => {
    const ctx = await setup();
    ctx.el.disabled = true;
    ctx.el.required = true;
    ctx.el.size = 'large';
    ctx.el.labelPosition = 'inline';
    await settle(ctx);
    for (const input of [ctx.min, ctx.max]) {
      expect(input.disabled).toBe(true);
      expect(input.required).toBe(true);
      expect(input.size).toBe('large');
      expect(input.labelPosition).toBe('inline');
    }
  });

  it('should be invalid when the end is before the start', async () => {
    const ctx = await setup();
    ctx.min.valueAsDate = new Date(2026, 2, 20);
    ctx.max.valueAsDate = new Date(2026, 0, 5);
    await settle(ctx);
    expect(ctx.el.checkValidity()).toBe(false);
    expect(ctx.el.validationMessage).toBe('The end date must not be before the start date.');
  });

  it('should be valid when the end is after the start', async () => {
    const ctx = await setup();
    ctx.min.valueAsDate = new Date(2026, 0, 5);
    ctx.max.valueAsDate = new Date(2026, 2, 20);
    await settle(ctx);
    expect(ctx.el.checkValidity()).toBe(true);
  });

  it('should be valid when only one value is set', async () => {
    const ctx = await setup();
    ctx.min.valueAsDate = new Date(2026, 2, 20);
    await settle(ctx);
    expect(ctx.el.checkValidity()).toBe(true);
  });

  it('should submit both values under its name', async () => {
    const screen = render(html`
      <form>
        <forge-date-range-input name="range">
          <forge-date-input slot="min"></forge-date-input>
          <forge-date-input slot="max"></forge-date-input>
        </forge-date-range-input>
      </form>
    `);
    const el = screen.container.querySelector('forge-date-range-input') as DateRangeInputComponent;
    const min = el.minInput as DateInputComponent;
    const max = el.maxInput as DateInputComponent;
    await Promise.all([el.updateComplete, min.updateComplete, max.updateComplete]);
    min.valueAsDate = new Date(2026, 0, 5);
    max.valueAsDate = new Date(2026, 2, 20);
    await Promise.all([min.updateComplete, max.updateComplete]);
    await el.updateComplete;
    await new Promise(resolve => setTimeout(resolve));
    const data = new FormData(screen.container.querySelector('form') as HTMLFormElement);
    expect(data.get('range-min')).toBe(min.value);
    expect(data.get('range-max')).toBe(max.value);
    expect(min.value).not.toBe('');
  });
});
