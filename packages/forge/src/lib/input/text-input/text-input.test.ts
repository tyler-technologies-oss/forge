import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import type { TextInputComponent } from './text-input.js';

import './text-input.js';

const setup = async (
  template = html`<forge-text-input label="Name"></forge-text-input>`
): Promise<{ screen: ReturnType<typeof render>; el: TextInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-text-input') as TextInputComponent;
  await el.updateComplete;
  return { screen, el };
};

describe('TextInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should default all properties', async () => {
    const el = document.createElement('forge-text-input') as TextInputComponent;
    expect(el.value).toBe('');
    expect(el.type).toBe('text');
    expect(el.name).toBe('');
    expect(el.label).toBe('');
    expect(el.disabled).toBe(false);
    expect(el.readonly).toBe(false);
    expect(el.required).toBe(false);
    expect(el.minLength).toBeNull();
    expect(el.maxLength).toBeNull();
  });

  it('should associate the label with the input', async () => {
    const { screen } = await setup();
    await expect.element(screen.getByRole('textbox', { name: 'Name' })).toBeVisible();
  });

  it('should use slotted label content as the accessible name', async () => {
    const { screen } = await setup(html`<forge-text-input><span slot="label">Full name</span></forge-text-input>`);
    await expect.element(screen.getByRole('textbox', { name: 'Full name' })).toBeVisible();
  });

  it('should prefer the slotted label over the label property', async () => {
    const { screen } = await setup(html`<forge-text-input label="Name"><span slot="label">Full name</span></forge-text-input>`);
    await expect.element(screen.getByRole('textbox', { name: 'Full name' })).toBeVisible();
  });

  it('should place the label before the input in the inline direction when label-position is inline', async () => {
    const { el } = await setup(html`<forge-text-input label="Name" label-position="inline"></forge-text-input>`);
    const label = el.shadowRoot!.querySelector('[part="label"]')!.getBoundingClientRect();
    const container = el.shadowRoot!.querySelector('[part="container"]')!.getBoundingClientRect();
    expect(label.right).toBeLessThanOrEqual(container.left);
    expect(label.top).toBeLessThan(container.bottom);
    expect(label.bottom).toBeGreaterThan(container.top);
  });

  it('should place the label above the input by default', async () => {
    const { el } = await setup();
    const label = el.shadowRoot!.querySelector('[part="label"]')!.getBoundingClientRect();
    const container = el.shadowRoot!.querySelector('[part="container"]')!.getBoundingClientRect();
    expect(label.bottom).toBeLessThanOrEqual(container.top);
  });

  it('should default the emphasis to default', async () => {
    const { el } = await setup();
    expect(el.emphasis).toBe('default');
  });

  it('should only show a bottom outline when emphasis is ghost', async () => {
    const { el } = await setup(html`<forge-text-input label="Name" emphasis="ghost"></forge-text-input>`);
    const style = getComputedStyle(el.shadowRoot!.querySelector('[part="container"]')!);
    expect(style.borderTopColor).toBe('rgba(0, 0, 0, 0)');
    expect(style.borderLeftColor).toBe('rgba(0, 0, 0, 0)');
    expect(style.borderRightColor).toBe('rgba(0, 0, 0, 0)');
    expect(style.borderBottomColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('should show an outline on all sides when emphasis is default', async () => {
    const { el } = await setup();
    const style = getComputedStyle(el.shadowRoot!.querySelector('[part="container"]')!);
    expect(style.borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(style.borderLeftColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('should keep the sides transparent when a ghost input is hovered or invalid', async () => {
    const { el } = await setup(html`<forge-text-input label="Name" emphasis="ghost" required></forge-text-input>`);
    const container = el.shadowRoot!.querySelector('[part="container"]')!;
    await userEvent.hover(container);
    expect(getComputedStyle(container).borderLeftColor).toBe('rgba(0, 0, 0, 0)');
    el.reportValidity();
    await el.updateComplete;
    expect(getComputedStyle(container).borderLeftColor).toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(container).borderBottomColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  describe('ai', () => {
    const TRANSPARENT = 'rgba(0, 0, 0, 0)';
    const getContainer = (el: TextInputComponent): HTMLElement => el.shadowRoot!.querySelector('[part="container"]') as HTMLElement;

    it('should default ai to false', async () => {
      const { el } = await setup();
      expect(el.ai).toBe(false);
    });

    it('should not use a gradient background by default', async () => {
      const { el } = await setup();
      expect(getComputedStyle(getContainer(el)).backgroundImage).toBe('none');
    });

    it('should use a gradient background and a transparent border when ai', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" ai></forge-text-input>`);
      const style = getComputedStyle(getContainer(el));
      expect(style.backgroundImage).toContain('radial-gradient');
      expect(style.borderTopColor).toBe(TRANSPARENT);
      expect(style.borderBottomColor).toBe(TRANSPARENT);
    });

    it('should keep the transparent border when hovered', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" ai></forge-text-input>`);
      const container = getContainer(el);
      await userEvent.hover(container);
      expect(getComputedStyle(container).borderLeftColor).toBe(TRANSPARENT);
    });

    it('should draw a glow around the container when ai', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" ai></forge-text-input>`);
      const glow = getComputedStyle(getContainer(el), '::before');
      expect(glow.content).toBe('""');
      expect(glow.backgroundImage).toContain('radial-gradient');
    });

    it('should keep the error border but use the gradient background when invalid', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" ai required></forge-text-input>`);
      el.reportValidity();
      await el.updateComplete;
      const style = getComputedStyle(getContainer(el));
      expect(style.backgroundImage).toContain('radial-gradient');
      expect(style.borderLeftColor).not.toBe(TRANSPARENT);
      expect(getComputedStyle(getContainer(el), '::before').content).toBe('none');
    });

    it('should only use a gradient on the bottom border when ghost', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" ai emphasis="ghost"></forge-text-input>`);
      const container = getContainer(el);
      expect(getComputedStyle(container).borderLeftColor).toBe(TRANSPARENT);
      expect(getComputedStyle(container).borderBottomColor).toBe(TRANSPARENT);
      const border = getComputedStyle(container, '::before');
      expect(border.backgroundImage).toContain('radial-gradient');
      expect(border.height).toBe('1px');
    });

    it('should show a sparkle icon before the other accessories when ai', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" ai required></forge-text-input>`);
      el.reportValidity();
      await el.updateComplete;
      const icons = Array.from(el.shadowRoot!.querySelectorAll('[part="container"] > forge-icon'));
      expect(icons[0].getAttribute('name')).toBe('ai_sparkle_outline');
      expect(icons[1].getAttribute('name')).toBe('error');
    });

    it('should not show a sparkle icon when not ai', async () => {
      const { el } = await setup();
      expect(el.shadowRoot!.querySelector('[name="ai_sparkle_outline"]')).toBeNull();
    });

    it('should not use the gradient when disabled or read only', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" ai disabled></forge-text-input>`);
      expect(getComputedStyle(getContainer(el)).backgroundImage).toBe('none');
      el.disabled = false;
      el.readonly = true;
      await el.updateComplete;
      expect(getComputedStyle(getContainer(el)).backgroundImage).toBe('none');
    });
  });

  it('should show the required mark before the label when required', async () => {
    const { el } = await setup(html`<forge-text-input label="Name" required></forge-text-input>`);
    const label = el.shadowRoot!.querySelector('[part="label"]')!;
    expect(getComputedStyle(label, '::before').content).not.toBe('none');
  });

  it('should hide the required mark when noRequiredMark is set', async () => {
    const { el } = await setup(html`<forge-text-input label="Name" required no-required-mark></forge-text-input>`);
    const label = el.shadowRoot!.querySelector('[part="label"]')!;
    expect(el.noRequiredMark).toBe(true);
    expect(getComputedStyle(label, '::before').content).toBe('none');
    expect(el.required).toBe(true);
  });

  it('should keep the container size the same when emphasis is ghost', async () => {
    const { el } = await setup(html`<forge-text-input label="Name" emphasis="ghost"></forge-text-input>`);
    const { el: defaultEl } = await setup();
    const ghostRect = el.shadowRoot!.querySelector('[part="container"]')!.getBoundingClientRect();
    const defaultRect = defaultEl.shadowRoot!.querySelector('[part="container"]')!.getBoundingClientRect();
    expect(ghostRect.height).toBe(defaultRect.height);
  });

  it('should size the container to match each size', async () => {
    const expected = { 'extra-small': 24, small: 32, medium: 40, large: 48, 'extra-large': 56 } as const;
    const { el } = await setup(html`<forge-text-input label="Name" clear></forge-text-input>`);
    const container = el.shadowRoot!.querySelector('[part="container"]') as HTMLElement;

    for (const [size, height] of Object.entries(expected)) {
      el.size = size as keyof typeof expected;
      await el.updateComplete;
      expect(container.getBoundingClientRect().height).toBe(height);
    }
  });

  it('should hide the label when there is no label property or slotted label', async () => {
    const { el } = await setup(html`<forge-text-input aria-label="Nickname"></forge-text-input>`);
    expect(el.shadowRoot?.querySelector<HTMLElement>('[part=label]')?.checkVisibility()).toBe(false);
  });

  it('should show slotted support text', async () => {
    const { screen } = await setup(html`<forge-text-input label="Name"><span slot="support-text">Your legal name</span></forge-text-input>`);
    await expect.element(screen.getByText('Your legal name')).toBeVisible();
  });

  it('should describe the input with slotted support text', async () => {
    const { el } = await setup(html`<forge-text-input label="Name"><span slot="support-text">Your legal name</span></forge-text-input>`);
    const described = el.shadowRoot?.querySelector('input')?.ariaDescribedByElements;
    expect(described?.map(element => element.id)).toEqual(['support-text']);
  });

  it('should replace slotted support text with the validation message when invalid', async () => {
    const { screen, el } = await setup(html`<forge-text-input label="Name" required><span slot="support-text">Your legal name</span></forge-text-input>`);
    el.focus();
    await userEvent.tab();
    await el.updateComplete;

    await expect.element(screen.getByText(el.validationMessage)).toBeVisible();
    await expect.element(screen.getByText('Your legal name')).not.toBeVisible();
  });

  it('should use the aria-label as the accessible name when there is no label', async () => {
    const { screen } = await setup(html`<forge-text-input aria-label="Nickname"></forge-text-input>`);
    await expect.element(screen.getByRole('textbox', { name: 'Nickname' })).toBeVisible();
  });

  it('should forward unprefixed aria attributes to the native input', async () => {
    const { el } = await setup(html`<forge-text-input label="Name" haspopup="listbox" expanded="false" roledescription="search box"></forge-text-input>`);
    const control = el.shadowRoot?.querySelector('input');
    expect(control?.getAttribute('aria-haspopup')).toBe('listbox');
    expect(control?.getAttribute('aria-expanded')).toBe('false');
    expect(control?.getAttribute('aria-roledescription')).toBe('search box');
  });

  it('should update and remove forwarded aria attributes when the host attribute changes', async () => {
    const { el } = await setup(html`<forge-text-input label="Name" expanded="false"></forge-text-input>`);
    const control = el.shadowRoot?.querySelector('input');
    el.setAttribute('expanded', 'true');
    await el.updateComplete;
    expect(control?.getAttribute('aria-expanded')).toBe('true');
    el.removeAttribute('expanded');
    await el.updateComplete;
    expect(control?.hasAttribute('aria-expanded')).toBe(false);
  });

  it('should describe the input with elements referenced by the describedby attribute', async () => {
    const { el } = await setup(html`
      <p id="hint">Use your legal name</p>
      <forge-text-input label="Name" describedby="hint"></forge-text-input>
    `);
    const described = el.shadowRoot?.querySelector('input')?.ariaDescribedByElements;
    expect(described?.map(element => element.id)).toEqual(['hint']);
  });

  it('should include the support text after elements referenced by describedby', async () => {
    const { el } = await setup(html`
      <p id="hint">Use your legal name</p>
      <forge-text-input label="Name" support-text="Required by law" describedby="hint"></forge-text-input>
    `);
    const described = el.shadowRoot?.querySelector('input')?.ariaDescribedByElements;
    expect(described?.map(element => element.id)).toEqual(['hint', 'support-text']);
  });

  it('should name the input with elements referenced by the labelledby attribute', async () => {
    const { el } = await setup(html`
      <span id="name-label">Full name</span>
      <forge-text-input labelledby="name-label"></forge-text-input>
    `);
    const labelledBy = el.shadowRoot?.querySelector('input')?.ariaLabelledByElements;
    expect(labelledBy?.map(element => element.id)).toEqual(['name-label']);
  });

  it('should label the native input with a label that targets the host id', async () => {
    const { screen, el } = await setup(html`
      <label for="email">Email address</label>
      <forge-text-input id="email"></forge-text-input>
    `);
    const label = screen.container.querySelector('label');
    expect(el.shadowRoot?.querySelector('input')?.ariaLabelledByElements).toEqual([label]);
  });

  it('should label the native input with a label that wraps the host', async () => {
    const { screen, el } = await setup(html`<label>Phone <forge-text-input></forge-text-input></label>`);
    const label = screen.container.querySelector('label');
    expect(el.shadowRoot?.querySelector('input')?.ariaLabelledByElements).toEqual([label]);
  });

  it('should label the native input with every external label', async () => {
    const { screen, el } = await setup(html`
      <label for="email">Email</label>
      <label for="email">(work)</label>
      <forge-text-input id="email"></forge-text-input>
    `);
    const labels = Array.from(screen.container.querySelectorAll('label'));
    expect(el.shadowRoot?.querySelector('input')?.ariaLabelledByElements).toEqual(labels);
  });

  it('should label the native input with both the external label and the label property', async () => {
    const { screen, el } = await setup(html`
      <label for="email">Contact</label>
      <forge-text-input id="email" label="Email"></forge-text-input>
    `);
    const external = screen.container.querySelector('label');
    const internal = el.shadowRoot?.querySelector('label');
    expect(el.shadowRoot?.querySelector('input')?.ariaLabelledByElements).toEqual([external, internal]);
  });

  it('should not set aria-labelledby when there are no external labels', async () => {
    const { el } = await setup();
    expect(el.shadowRoot?.querySelector('input')?.ariaLabelledByElements).toBeNull();
  });

  it('should prefer the labelledby attribute over external labels', async () => {
    const { screen, el } = await setup(html`
      <label for="email">Email address</label>
      <span id="other">Other name</span>
      <forge-text-input id="email" labelledby="other"></forge-text-input>
    `);
    const other = screen.container.querySelector('#other');
    expect(el.shadowRoot?.querySelector('input')?.ariaLabelledByElements).toEqual([other]);
  });

  it('should prefer the aria-label over external labels', async () => {
    const { screen, el } = await setup(html`
      <label for="email">Email address</label>
      <forge-text-input id="email" aria-label="Nickname"></forge-text-input>
    `);
    await expect.element(screen.getByRole('textbox', { name: 'Nickname' })).toBeVisible();
    expect(el.shadowRoot?.querySelector('input')?.ariaLabelledByElements).toBeNull();
  });

  it('should resolve references from the root that contains the input', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<span id="lbl">Scoped name</span><forge-text-input labelledby="lbl"></forge-text-input>`;
    const el = root.querySelector('forge-text-input') as TextInputComponent;
    await el.updateComplete;
    const control = el.shadowRoot?.querySelector('input');
    expect(control?.ariaLabelledByElements?.[0]).toBe(root.getElementById('lbl'));
    host.remove();
  });

  it('should reference controlled and active descendant elements across the shadow boundary', async () => {
    const { el } = await setup(html`
      <ul id="list">
        <li id="option-1" role="option">One</li>
      </ul>
      <forge-text-input label="Name" controls="list" activedescendant="option-1"></forge-text-input>
    `);
    const control = el.shadowRoot?.querySelector('input');
    expect(control?.ariaControlsElements?.[0]?.id).toBe('list');
    expect(control?.ariaActiveDescendantElement?.id).toBe('option-1');
  });

  it('should clear references when the attribute is removed', async () => {
    const { el } = await setup(html`
      <span id="lbl">Full name</span>
      <forge-text-input labelledby="lbl"></forge-text-input>
    `);
    el.removeAttribute('labelledby');
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('input')?.ariaLabelledByElements).toBeNull();
  });

  it('should update value and dispatch events when the user types', async () => {
    const { screen, el } = await setup();
    const inputSpy = vi.fn();
    const changeSpy = vi.fn();
    el.addEventListener('input', inputSpy);
    el.addEventListener('change', changeSpy);

    const textbox = screen.getByRole('textbox');
    await userEvent.type(textbox, 'abc');
    await userEvent.tab();

    expect(el.value).toBe('abc');
    expect(inputSpy).toHaveBeenCalledTimes(3);
    expect(changeSpy).toHaveBeenCalledTimes(1);
  });

  it('should render the value property', async () => {
    const { screen, el } = await setup();
    el.value = 'hello';
    await el.updateComplete;
    await expect.element(screen.getByRole('textbox')).toHaveValue('hello');
  });

  it('should be focusable via focus()', async () => {
    const { el } = await setup();
    el.focus();
    expect(document.activeElement).toBe(el);
    expect(el.matches(':focus')).toBe(true);
  });

  it('should reflect the type to the input', async () => {
    const { screen } = await setup(html`<forge-text-input label="Search" type="search"></forge-text-input>`);
    await expect.element(screen.getByRole('searchbox')).toBeVisible();
  });

  it('should not allow editing when disabled', async () => {
    const { screen } = await setup(html`<forge-text-input label="Name" disabled></forge-text-input>`);
    await expect.element(screen.getByRole('textbox')).toBeDisabled();
  });

  it('should be disabled by a disabled fieldset', async () => {
    const screen = render(html`<fieldset disabled><forge-text-input label="Name"></forge-text-input></fieldset>`);
    await expect.element(screen.getByRole('textbox')).toBeDisabled();
  });

  describe('validation', () => {
    it('should be invalid when required and empty', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" required></forge-text-input>`);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
    });

    it('should become valid when a value is provided', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" required></forge-text-input>`);
      el.value = 'Sam';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('should validate pattern', async () => {
      const { el } = await setup(html`<forge-text-input label="Code" pattern="[0-9]+" value="abc"></forge-text-input>`);
      expect(el.validity.patternMismatch).toBe(true);
      el.value = '123';
      await el.updateComplete;
      expect(el.validity.valid).toBe(true);
    });

    it('should validate email type', async () => {
      const { el } = await setup(html`<forge-text-input label="Email" type="email" value="nope"></forge-text-input>`);
      expect(el.validity.typeMismatch).toBe(true);
    });

    it('should support custom validity', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" value="x"></forge-text-input>`);
      el.setCustomValidity('Taken');
      expect(el.validity.customError).toBe(true);
      expect(el.validationMessage).toBe('Taken');
      el.setCustomValidity('');
      expect(el.validity.valid).toBe(true);
    });

    it('should show the validation message after the input loses focus', async () => {
      const { screen, el } = await setup(html`<forge-text-input label="Name" required support-text="Your name"></forge-text-input>`);
      await expect.element(screen.getByText('Your name')).toBeVisible();

      el.focus();
      await userEvent.tab();
      await el.updateComplete;

      await expect.element(screen.getByText(el.validationMessage)).toBeVisible();
      await expect.element(screen.getByRole('textbox')).toBeInvalid();
    });

    it('should show the validation message after the form is validated', async () => {
      const screen = render(html`<form><forge-text-input label="Name" required></forge-text-input></form>`);
      const el = screen.container.querySelector('forge-text-input') as TextInputComponent;
      await el.updateComplete;

      expect(el.form?.reportValidity()).toBe(false);
      await el.updateComplete;

      await expect.element(screen.getByText(el.validationMessage)).toBeVisible();
    });
  });

  describe('forms', () => {
    const setupForm = async (
      template = html`<form><forge-text-input name="name" label="Name" value="Sam"></forge-text-input></form>`
    ): Promise<{ form: HTMLFormElement; el: TextInputComponent }> => {
      const screen = render(template);
      const form = screen.container.querySelector('form') as HTMLFormElement;
      const el = form.querySelector('forge-text-input') as TextInputComponent;
      await el.updateComplete;
      return { form, el };
    };

    it('should expose its form', async () => {
      const { el } = await setup();
      expect(el.form).toBeNull();
      const { form, el: inner } = await setupForm();
      expect(inner.form).toBe(form);
    });

    it('should submit its value with the form', async () => {
      const { form } = await setupForm();
      expect(new FormData(form).get('name')).toBe('Sam');
    });

    it('should submit updated values', async () => {
      const { form, el } = await setupForm();
      el.value = 'Alex';
      await el.updateComplete;
      expect(new FormData(form).get('name')).toBe('Alex');
    });

    it('should not submit when disabled', async () => {
      const { form } = await setupForm(html`<form><forge-text-input name="name" disabled value="Sam"></forge-text-input></form>`);
      expect(new FormData(form).has('name')).toBe(false);
    });

    it('should restore the default value when the form is reset', async () => {
      const { form, el } = await setupForm();
      el.value = 'Alex';
      await el.updateComplete;
      form.reset();
      await el.updateComplete;
      expect(el.value).toBe('Sam');
    });
  });

  describe('clear button', () => {
    const getClear = (el: TextInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="clear"]') ?? null;

    it('should not render the clear button by default', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" value="Sam"></forge-text-input>`);
      expect(el.clear).toBe(false);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when there is no value', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" clear></forge-text-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should render the clear button when clear is set and there is a value', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" value="Sam" clear></forge-text-input>`);
      expect(getClear(el)).not.toBeNull();
    });

    it('should not render the clear button when disabled', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" value="Sam" clear disabled></forge-text-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when readonly', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" value="Sam" clear readonly></forge-text-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should remove the clear button when the input becomes disabled', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" value="Sam" clear></forge-text-input>`);
      el.disabled = true;
      await el.updateComplete;
      expect(getClear(el)).toBeNull();
    });

    it('should clear the value, dispatch events, and focus the input when clicked', async () => {
      const { screen, el } = await setup(html`<forge-text-input label="Name" value="Sam" clear></forge-text-input>`);
      const inputSpy = vi.fn();
      const changeSpy = vi.fn();
      el.addEventListener('input', inputSpy);
      el.addEventListener('change', changeSpy);

      await screen.getByRole('button', { name: 'Clear' }).click();
      await el.updateComplete;

      expect(el.value).toBe('');
      expect(inputSpy).toHaveBeenCalledTimes(1);
      expect(changeSpy).toHaveBeenCalledTimes(1);
      expect(el.shadowRoot?.activeElement?.id).toBe('control');
      expect(getClear(el)).toBeNull();
    });
  });

  describe('mask', () => {
    const PHONE_MASK = { mask: '(000) 000-0000', lazy: true };

    it('should format typed text with the mask', async () => {
      const { screen, el } = await setup();
      el.mask = PHONE_MASK;
      await el.updateComplete;

      await screen.getByRole('textbox', { name: 'Name' }).fill('5551234567');
      await el.updateComplete;

      expect(el.value).toBe('(555) 123-4567');
    });

    it('should reject characters that the mask does not allow', async () => {
      const { screen, el } = await setup(html`<forge-text-input label="Name"></forge-text-input>`);
      el.mask = PHONE_MASK;
      await el.updateComplete;

      await userEvent.click(screen.getByRole('textbox', { name: 'Name' }));
      await userEvent.keyboard('5a5');
      await el.updateComplete;

      expect(el.value).toBe('(55');
    });

    it('should apply the mask to a value that is set programmatically', async () => {
      const { el } = await setup();
      el.mask = PHONE_MASK;
      await el.updateComplete;

      el.value = '5551234567';
      await el.updateComplete;
      await el.updateComplete;

      expect(el.value).toBe('(555) 123-4567');
    });

    it('should apply the mask to an initial value', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" value="5551234567" .mask=${PHONE_MASK}></forge-text-input>`);
      await el.updateComplete;

      expect(el.value).toBe('(555) 123-4567');
    });

    it('should stop masking when the mask is removed', async () => {
      const { screen, el } = await setup();
      el.mask = PHONE_MASK;
      await el.updateComplete;
      el.mask = null;
      await el.updateComplete;

      await screen.getByRole('textbox', { name: 'Name' }).fill('abc');
      await el.updateComplete;

      expect(el.value).toBe('abc');
    });

    it('should use the new options when the mask changes', async () => {
      const { screen, el } = await setup();
      el.mask = PHONE_MASK;
      await el.updateComplete;
      el.mask = { mask: '000-000', lazy: true };
      await el.updateComplete;

      await screen.getByRole('textbox', { name: 'Name' }).fill('123456');
      await el.updateComplete;

      expect(el.value).toBe('123-456');
    });

    it('should not apply the mask to an email input', async () => {
      const { screen, el } = await setup(html`<forge-text-input label="Name" type="email" .mask=${PHONE_MASK}></forge-text-input>`);

      await screen.getByRole('textbox', { name: 'Name' }).fill('a@b.co');
      await el.updateComplete;

      expect(el.value).toBe('a@b.co');
    });
  });

  describe('autocapitalize', () => {
    it('should forward autocapitalize to the native control', async () => {
      const { el } = await setup(html`<forge-text-input label="Name" autocapitalize="words"></forge-text-input>`);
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
      const el = screen.container.querySelector('forge-text-input') as HTMLElement & { updateComplete: Promise<boolean> };
      await el.updateComplete;
      return new FormData(screen.container.querySelector('form') as HTMLFormElement);
    };

    it('should submit the text direction under the dirname', async () => {
      const data = await submit(html`<form><forge-text-input name="note" dirname="note.dir" value="hello"></forge-text-input></form>`);
      expect(data.get('note')).toBe('hello');
      expect(data.get('note.dir')).toBe('ltr');
    });

    it('should submit rtl when the text is right to left', async () => {
      const data = await submit(html`<form dir="rtl"><forge-text-input name="note" dirname="note.dir" value="hello"></forge-text-input></form>`);
      expect(data.get('note.dir')).toBe('rtl');
    });

    it('should not submit a direction without a dirname', async () => {
      const data = await submit(html`<form><forge-text-input name="note" value="hello"></forge-text-input></form>`);
      expect(Array.from(data.keys())).toEqual(['note']);
    });

    it('should not submit a direction without a name', async () => {
      const data = await submit(html`<form><forge-text-input dirname="note.dir" value="hello"></forge-text-input></form>`);
      expect(Array.from(data.keys())).toEqual([]);
    });
  });
});
