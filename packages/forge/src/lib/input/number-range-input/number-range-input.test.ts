import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-lit';
import type { NumberInputComponent } from '../number-input/number-input.js';
import { NumberRangeInputComponent } from './number-range-input.js';

interface Setup {
  screen: ReturnType<typeof render>;
  el: NumberRangeInputComponent;
  min: NumberInputComponent;
  max: NumberInputComponent;
}

const setup = async (
  template = html`
    <forge-number-range-input label="Price">
      <forge-number-input slot="min" aria-label="Minimum price"></forge-number-input>
      <forge-number-input slot="max" aria-label="Maximum price"></forge-number-input>
    </forge-number-range-input>
  `
): Promise<Setup> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-number-range-input') as NumberRangeInputComponent;
  const min = el.querySelector('[slot="min"]') as NumberInputComponent;
  const max = el.querySelector('[slot="max"]') as NumberInputComponent;
  await Promise.all([el.updateComplete, min?.updateComplete, max?.updateComplete]);
  return { screen, el, min, max };
};

const settle = async ({ el, min, max }: Setup): Promise<void> => {
  await el.updateComplete;
  await Promise.all([min?.updateComplete, max?.updateComplete]);
  await el.updateComplete;
};

describe('NumberRangeInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-number-range-input') as NumberRangeInputComponent;
    expect(el.name).toBe('');
    expect(el.label).toBe('');
    expect(el.supportText).toBe('');
    expect(el.disabled).toBe(false);
    expect(el.readonly).toBe(false);
    expect(el.required).toBe(false);
    expect(el.warning).toBe(false);
    expect(el.density).toBe('medium');
    expect(el.orientation).toBe('horizontal');
    expect(el.autocomplete).toBe('');
    expect(el.min).toBeNull();
    expect(el.max).toBeNull();
    expect(el.step).toBeNull();
    expect(el.noSpinner).toBe(false);
  });

  it('should be form associated', async () => {
    const { el } = await setup(html`
      <form>
        <forge-number-range-input label="Price"></forge-number-range-input>
      </form>
    `);
    expect(el.form).toBe(el.closest('form'));
  });

  it('should have a group role', async () => {
    const { el } = await setup();
    expect(el.getAttribute('role')).toBe('group');
  });

  it('should render the label property', async () => {
    const { el } = await setup();
    expect(el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()).toBe('Price');
  });

  it('should hide the label when there is none', async () => {
    const { el } = await setup(html`<forge-number-range-input></forge-number-range-input>`);
    expect(el.shadowRoot?.querySelector<HTMLElement>('[part="label"]')?.hidden).toBe(true);
  });

  it('should render the label slot instead of the label property', async () => {
    const { el } = await setup(html`
      <forge-number-range-input label="Property">
        <span slot="label">Slotted</span>
        <forge-number-input slot="min"></forge-number-input>
        <forge-number-input slot="max"></forge-number-input>
      </forge-number-range-input>
    `);
    const slot = el.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="label"]');
    expect(slot?.assignedElements()[0]?.textContent).toBe('Slotted');
    expect(el.shadowRoot?.querySelector<HTMLElement>('[part="label"]')?.hidden).toBe(false);
  });

  it('should show the label slot without the label property', async () => {
    const { el } = await setup(html`
      <forge-number-range-input>
        <span slot="label">Slotted</span>
      </forge-number-range-input>
    `);
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector<HTMLElement>('[part="label"]')?.hidden).toBe(false);
  });

  it('should expose the slotted inputs', async () => {
    const { el, min, max } = await setup();
    expect(el.minInput).toBe(min);
    expect(el.maxInput).toBe(max);
  });

  it('should be labelled by its label', async () => {
    const { el } = await setup();
    const label = el.shadowRoot?.querySelector('[part="label"]');
    const internals = (el as unknown as { ariaLabelledByElements?: Element[] }).ariaLabelledByElements;
    if (internals) {
      expect(internals).toContain(label);
    }
    await expect(el).toBeAccessible();
  });

  it('should be labelled by an associated label element', async () => {
    const screen = render(html`
      <label for="range">Outside label</label>
      <forge-number-range-input id="range"></forge-number-range-input>
    `);
    const el = screen.container.querySelector('forge-number-range-input') as NumberRangeInputComponent;
    await el.updateComplete;
    expect(el.labels.length).toBe(1);
  });

  it('should focus the min input when the label is clicked', async () => {
    const { el, min } = await setup();
    await userEvent.click(el.shadowRoot?.querySelector('[part="label"]') as HTMLElement);
    expect(document.activeElement).toBe(min);
  });

  it('should render support text', async () => {
    const { el } = await setup();
    el.supportText = 'Enter a range';
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[part="support-text"]')?.textContent).toContain('Enter a range');
  });

  describe('orientation', () => {
    const getDirection = (el: NumberRangeInputComponent): string =>
      getComputedStyle(el.shadowRoot?.querySelector('[part="inputs"]') as HTMLElement).flexDirection;

    it('should lay out the inputs in a row by default', async () => {
      const { el } = await setup();
      expect(getDirection(el)).toBe('row');
    });

    it('should stack the inputs when vertical', async () => {
      const { el, min, max } = await setup();
      el.orientation = 'vertical';
      await el.updateComplete;
      expect(getDirection(el)).toBe('column');
      expect(max.getBoundingClientRect().top).toBeGreaterThanOrEqual(min.getBoundingClientRect().bottom);
      expect(max.getBoundingClientRect().width).toBe(min.getBoundingClientRect().width);
    });

    it('should set the orientation from the attribute', async () => {
      const { el } = await setup(html`<forge-number-range-input orientation="vertical"></forge-number-range-input>`);
      expect(el.orientation).toBe('vertical');
      expect(getDirection(el)).toBe('column');
    });

    it('should lay out the inputs side by side when horizontal', async () => {
      const { min, max } = await setup();
      expect(max.getBoundingClientRect().left).toBeGreaterThanOrEqual(min.getBoundingClientRect().right);
    });
  });

  describe('context', () => {
    it('should apply shared properties to both inputs', async () => {
      const ctx = await setup();
      const { el, min, max } = ctx;
      el.disabled = true;
      el.readonly = true;
      el.required = true;
      el.warning = true;
      el.density = 'small';
      el.autocomplete = 'off';
      await settle(ctx);

      for (const input of [min, max]) {
        expect(input.disabled).toBe(true);
        expect(input.readonly).toBe(true);
        expect(input.required).toBe(true);
        expect(input.warning).toBe(true);
        expect(input.density).toBe('small');
        expect(input.autocomplete).toBe('off');
      }
    });

    it('should apply number properties to both inputs', async () => {
      const ctx = await setup();
      const { el, min, max } = ctx;
      el.min = 5;
      el.max = 50;
      el.step = 5;
      el.noSpinner = true;
      await settle(ctx);

      for (const input of [min, max]) {
        expect(input.min).toBe(5);
        expect(input.max).toBe(50);
        expect(input.step).toBe(5);
        expect(input.noSpinner).toBe(true);
      }
    });

    it('should apply properties set as attributes before the inputs render', async () => {
      const { min, max } = await setup(html`
        <forge-number-range-input disabled min="2" max="9" step="any" density="large">
          <forge-number-input slot="min"></forge-number-input>
          <forge-number-input slot="max"></forge-number-input>
        </forge-number-range-input>
      `);
      for (const input of [min, max]) {
        expect(input.disabled).toBe(true);
        expect(input.min).toBe(2);
        expect(input.max).toBe(9);
        expect(input.step).toBe('any');
        expect(input.density).toBe('large');
      }
    });

    it('should not override the own properties of an input when the range uses defaults', async () => {
      const { min, max } = await setup(html`
        <forge-number-range-input>
          <forge-number-input slot="min" disabled min="3" density="large"></forge-number-input>
          <forge-number-input slot="max"></forge-number-input>
        </forge-number-range-input>
      `);
      expect(min.disabled).toBe(true);
      expect(min.min).toBe(3);
      expect(min.density).toBe('large');
      expect(max.disabled).toBe(false);
    });

    it('should restore the own properties of an input when the range returns to defaults', async () => {
      const ctx = await setup(html`
        <forge-number-range-input>
          <forge-number-input slot="min" min="3" density="large"></forge-number-input>
          <forge-number-input slot="max"></forge-number-input>
        </forge-number-range-input>
      `);
      const { el, min, max } = ctx;
      el.min = 10;
      el.density = 'small';
      el.disabled = true;
      await settle(ctx);
      expect(min.min).toBe(10);
      expect(min.density).toBe('small');
      expect(min.disabled).toBe(true);

      el.min = null;
      el.density = 'medium';
      el.disabled = false;
      await settle(ctx);
      expect(min.min).toBe(3);
      expect(min.density).toBe('large');
      expect(min.disabled).toBe(false);
      expect(max.min).toBeNull();
      expect(max.density).toBe('medium');
    });

    it('should apply properties when the range input is defined after its inputs', async () => {
      const tag = 'forge-late-range-input';
      const screen = render(html`
        <forge-late-range-input disabled min="4">
          <forge-number-input slot="min"></forge-number-input>
        </forge-late-range-input>
      `);
      const input = screen.container.querySelector('forge-number-input') as NumberInputComponent;
      await input.updateComplete;
      expect(input.disabled).toBe(false);

      customElements.define(tag, class extends NumberRangeInputComponent {});
      await input.updateComplete;
      expect(input.disabled).toBe(true);
      expect(input.min).toBe(4);
    });

    it('should apply properties to an input that is added later', async () => {
      const ctx = await setup(html`<forge-number-range-input disabled min="4"></forge-number-range-input>`);
      const input = document.createElement('forge-number-input') as NumberInputComponent;
      input.slot = 'min';
      ctx.el.append(input);
      await input.updateComplete;
      expect(input.disabled).toBe(true);
      expect(input.min).toBe(4);
    });
  });

  describe('validation', () => {
    it('should be valid when empty', async () => {
      const { el } = await setup();
      expect(el.checkValidity()).toBe(true);
    });

    it('should be invalid when a required input is empty', async () => {
      const ctx = await setup();
      ctx.el.required = true;
      await settle(ctx);
      expect(ctx.el.checkValidity()).toBe(false);
      expect(ctx.el.validity.valueMissing).toBe(true);
      expect(ctx.el.validationMessage).not.toBe('');
    });

    it('should be valid when required inputs have values', async () => {
      const ctx = await setup();
      ctx.el.required = true;
      ctx.min.value = '1';
      ctx.max.value = '2';
      await settle(ctx);
      expect(ctx.el.checkValidity()).toBe(true);
    });

    it('should be invalid when the max is less than the min', async () => {
      const ctx = await setup();
      ctx.min.value = '10';
      ctx.max.value = '5';
      await settle(ctx);
      expect(ctx.el.checkValidity()).toBe(false);
      expect(ctx.el.validity.customError).toBe(true);
      expect(ctx.el.validationMessage).toBe('The maximum must not be less than the minimum.');
    });

    it('should be valid when the max equals the min', async () => {
      const ctx = await setup();
      ctx.min.value = '5';
      ctx.max.value = '5';
      await settle(ctx);
      expect(ctx.el.checkValidity()).toBe(true);
    });

    it('should become valid when the order is corrected', async () => {
      const ctx = await setup();
      ctx.min.value = '10';
      ctx.max.value = '5';
      await settle(ctx);
      ctx.max.value = '20';
      await settle(ctx);
      expect(ctx.el.checkValidity()).toBe(true);
    });

    it('should show the order message after the user leaves the range', async () => {
      const ctx = await setup();
      await userEvent.click(ctx.min.shadowRoot?.querySelector('input') as HTMLElement);
      await userEvent.keyboard('10');
      await userEvent.click(ctx.max.shadowRoot?.querySelector('input') as HTMLElement);
      await userEvent.keyboard('5');
      expect(ctx.el.shadowRoot?.querySelector('[part="support-text"]')?.textContent).not.toContain('maximum');
      await userEvent.click(document.body);
      await settle(ctx);
      expect(ctx.el.shadowRoot?.querySelector('[part="support-text"]')?.textContent).toContain('The maximum must not be less than the minimum.');
    });

    it('should report the validity of an invalid input', async () => {
      const ctx = await setup();
      ctx.el.min = 5;
      await settle(ctx);
      ctx.min.value = '1';
      await settle(ctx);
      expect(ctx.min.checkValidity()).toBe(false);
      expect(ctx.el.checkValidity()).toBe(false);
    });

    it('should support a custom validity message', async () => {
      const ctx = await setup();
      ctx.el.setCustomValidity('Nope');
      expect(ctx.el.validationMessage).toBe('Nope');
      expect(ctx.el.checkValidity()).toBe(false);
      ctx.el.setCustomValidity('');
      expect(ctx.el.checkValidity()).toBe(true);
    });

    it('should dispatch an invalid event from checkValidity', async () => {
      const ctx = await setup();
      let invalid = false;
      ctx.el.addEventListener('invalid', () => (invalid = true));
      ctx.el.setCustomValidity('Nope');
      ctx.el.checkValidity();
      expect(invalid).toBe(true);
    });
  });

  describe('form', () => {
    it('should submit both values under its name', async () => {
      const screen = render(html`
        <form>
          <forge-number-range-input name="price">
            <forge-number-input slot="min" value="1"></forge-number-input>
            <forge-number-input slot="max" value="9"></forge-number-input>
          </forge-number-range-input>
        </form>
      `);
      const el = screen.container.querySelector('forge-number-range-input') as NumberRangeInputComponent;
      const min = el.minInput as NumberInputComponent;
      const max = el.maxInput as NumberInputComponent;
      await Promise.all([el.updateComplete, min.updateComplete, max.updateComplete]);
      await el.updateComplete;
      const data = new FormData(screen.container.querySelector('form') as HTMLFormElement);
      expect(data.get('price-min')).toBe('1');
      expect(data.get('price-max')).toBe('9');
    });

    it('should update the submitted values when an input changes', async () => {
      const screen = render(html`
        <form>
          <forge-number-range-input name="price">
            <forge-number-input slot="min"></forge-number-input>
            <forge-number-input slot="max"></forge-number-input>
          </forge-number-range-input>
        </form>
      `);
      const el = screen.container.querySelector('forge-number-range-input') as NumberRangeInputComponent;
      const min = el.minInput as NumberInputComponent;
      await Promise.all([el.updateComplete, min.updateComplete]);
      await userEvent.click(min.shadowRoot?.querySelector('input') as HTMLElement);
      await userEvent.keyboard('7');
      await min.updateComplete;
      const data = new FormData(screen.container.querySelector('form') as HTMLFormElement);
      expect(data.get('price-min')).toBe('7');
    });

    it('should not submit values without a name', async () => {
      const screen = render(html`
        <form>
          <forge-number-range-input>
            <forge-number-input slot="min" value="1"></forge-number-input>
            <forge-number-input slot="max" value="9"></forge-number-input>
          </forge-number-range-input>
        </form>
      `);
      const el = screen.container.querySelector('forge-number-range-input') as NumberRangeInputComponent;
      await el.updateComplete;
      const data = new FormData(screen.container.querySelector('form') as HTMLFormElement);
      expect([...data.keys()]).toEqual([]);
    });

    it('should disable the inputs when a fieldset disables the range', async () => {
      const screen = render(html`
        <fieldset disabled>
          <forge-number-range-input>
            <forge-number-input slot="min"></forge-number-input>
            <forge-number-input slot="max"></forge-number-input>
          </forge-number-range-input>
        </fieldset>
      `);
      const el = screen.container.querySelector('forge-number-range-input') as NumberRangeInputComponent;
      const min = el.minInput as NumberInputComponent;
      await Promise.all([el.updateComplete, min.updateComplete]);
      await el.updateComplete;
      await min.updateComplete;
      expect(min.disabled).toBe(true);
    });
  });
});
