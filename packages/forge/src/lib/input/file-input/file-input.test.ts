import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import type { FileInputComponent } from './file-input.js';

import './file-input.js';

const setup = async (
  template = html`<forge-file-input label="Attachment"></forge-file-input>`
): Promise<{ screen: ReturnType<typeof render>; el: FileInputComponent }> => {
  const screen = render(template);
  const el = screen.container.querySelector('forge-file-input') as FileInputComponent;
  await el.updateComplete;
  return { screen, el };
};

const getControl = (el: FileInputComponent): HTMLInputElement => el.shadowRoot?.querySelector('input') as HTMLInputElement;
const getFileName = (el: FileInputComponent): HTMLElement => el.shadowRoot?.querySelector('[part="file-name"]') as HTMLElement;
const getBrowse = (el: FileInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="browse"]') ?? null;

const selectFiles = async (el: FileInputComponent, files: File[]): Promise<void> => {
  const control = getControl(el);
  const transfer = new DataTransfer();
  files.forEach(f => transfer.items.add(f));
  control.files = transfer.files;
  control.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  control.dispatchEvent(new Event('change', { bubbles: true }));
  await el.updateComplete;
  await el.updateComplete;
};

const file = (name: string, content = 'content'): File => new File([content], name, { type: 'text/plain' });

describe('FileInput', () => {
  it('should initialize with a shadow root', async () => {
    const { el } = await setup();
    expect(el.shadowRoot).not.toBeNull();
  });

  it('should be accessible', async () => {
    const { el } = await setup();
    await expect(el).toBeAccessible();
  });

  it('should be accessible when a file is selected', async () => {
    const { el } = await setup();
    await selectFiles(el, [file('report.txt')]);
    await expect(el).toBeAccessible();
  });

  it('should default all properties', () => {
    const el = document.createElement('forge-file-input') as FileInputComponent;
    expect(el.value).toBe('');
    expect(el.accept).toBe('');
    expect(el.multiple).toBe(false);
    expect(el.noBrowse).toBe(false);
    expect(el.files).toBeNull();
  });

  it('should render a native file input', async () => {
    const { el } = await setup();
    expect(getControl(el).type).toBe('file');
  });

  it('should associate the label with the file input', async () => {
    const { screen } = await setup();
    await expect.element(screen.getByLabelText('Attachment')).toBeInTheDocument();
  });

  it('should render a browse icon instead of a button', async () => {
    const { el } = await setup();
    expect(getBrowse(el)?.localName).toBe('forge-icon');
    expect(el.shadowRoot?.querySelector('button, forge-icon-button')).toBeNull();
  });

  it('should render a state layer', async () => {
    const { el } = await setup();
    expect(el.shadowRoot?.querySelector('forge-state-layer')).not.toBeNull();
  });

  it('should disable the state layer when disabled or read only', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" readonly></forge-file-input>`);
    expect(el.shadowRoot?.querySelector('forge-state-layer')?.disabled).toBe(true);
    const { el: enabled } = await setup();
    expect(enabled.shadowRoot?.querySelector('forge-state-layer')?.disabled).toBe(false);
  });

  it('should not render the browse icon when no-browse is set', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" no-browse></forge-file-input>`);
    expect(getBrowse(el)).toBeNull();
  });

  it('should show the placeholder when no file is selected', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" placeholder="No file selected"></forge-file-input>`);
    expect(getFileName(el).textContent?.trim()).toBe('No file selected');
  });

  it('should show the file name when a file is selected', async () => {
    const { el } = await setup();
    await selectFiles(el, [file('report.txt')]);
    expect(getFileName(el).textContent?.trim()).toBe('report.txt');
  });

  it('should show the number of files when multiple files are selected', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" multiple></forge-file-input>`);
    await selectFiles(el, [file('a.txt'), file('b.txt'), file('c.txt')]);
    expect(getFileName(el).textContent?.trim()).toBe('3 files selected');
  });

  it('should update the display when a selection of the same size has the same first file', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" multiple></forge-file-input>`);
    await selectFiles(el, [file('a.txt'), file('b.txt')]);
    await selectFiles(el, [file('a.txt')]);
    expect(getFileName(el).textContent?.trim()).toBe('a.txt');
  });

  it('should dispatch change and expose the files when the user selects a file', async () => {
    const { el } = await setup();
    const changeSpy = vi.fn();
    el.addEventListener('change', changeSpy);

    await selectFiles(el, [file('report.txt')]);

    expect(changeSpy).toHaveBeenCalledTimes(1);
    expect(el.files?.length).toBe(1);
    expect(el.files?.[0].name).toBe('report.txt');
    expect(el.value).toContain('report.txt');
  });

  it('should open the file picker when the browse icon is clicked', async () => {
    const { el } = await setup();
    const clickSpy = vi.fn((event: Event) => event.preventDefault());
    getControl(el).addEventListener('click', clickSpy);

    getBrowse(el)?.click();

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('should open the file picker when the file name is clicked', async () => {
    const { el } = await setup();
    const clickSpy = vi.fn((event: Event) => event.preventDefault());
    getControl(el).addEventListener('click', clickSpy);

    getFileName(el).click();

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('should open the file picker when any part of the container is clicked', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment"><span slot="start" id="prefix">Prefix</span></forge-file-input>`);
    const clickSpy = vi.fn((event: Event) => event.preventDefault());
    getControl(el).addEventListener('click', clickSpy);

    (el.shadowRoot?.querySelector('.container') as HTMLElement).click();
    el.querySelector<HTMLElement>('#prefix')?.click();
    (el.shadowRoot?.querySelector('[part="end"]') as HTMLElement).click();

    expect(clickSpy).toHaveBeenCalledTimes(3);
  });

  it('should not open the file picker when slotted interactive content is clicked', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment"><button slot="end" id="action">Action</button></forge-file-input>`);
    const clickSpy = vi.fn((event: Event) => event.preventDefault());
    getControl(el).addEventListener('click', clickSpy);

    el.querySelector<HTMLElement>('#action')?.click();

    expect(clickSpy).not.toHaveBeenCalled();
  });

  it('should open the file picker once per click', async () => {
    const { el } = await setup();
    const clickSpy = vi.fn((event: Event) => event.preventDefault());
    getControl(el).addEventListener('click', clickSpy);

    getFileName(el).click();
    getControl(el).click();

    expect(clickSpy).toHaveBeenCalledTimes(2);
  });

  it('should not open the file picker when disabled', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" disabled></forge-file-input>`);
    const clickSpy = vi.fn();
    getControl(el).addEventListener('click', clickSpy);

    getFileName(el).click();
    el.browse();

    expect(clickSpy).not.toHaveBeenCalled();
    expect(getControl(el).disabled).toBe(true);
  });

  it('should not open the file picker when read only', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" readonly></forge-file-input>`);
    const clickSpy = vi.fn();
    getControl(el).addEventListener('click', clickSpy);

    getFileName(el).click();

    expect(clickSpy).not.toHaveBeenCalled();
  });

  it('should forward accept and multiple to the native input', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" accept="image/*" multiple></forge-file-input>`);
    expect(getControl(el).accept).toBe('image/*');
    expect(getControl(el).multiple).toBe(true);
  });

  it('should clear the selection when the value is set to an empty string', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" placeholder="None"></forge-file-input>`);
    await selectFiles(el, [file('report.txt')]);

    el.value = '';
    await el.updateComplete;
    await el.updateComplete;

    expect(el.files?.length).toBe(0);
    expect(getFileName(el).textContent?.trim()).toBe('None');
  });

  it('should be invalid when required and no file is selected', async () => {
    const { el } = await setup(html`<forge-file-input label="Attachment" required></forge-file-input>`);
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);

    await selectFiles(el, [file('report.txt')]);

    expect(el.checkValidity()).toBe(true);
  });

  it('should submit the selected file with the form', async () => {
    const screen = render(html`<form><forge-file-input label="Attachment" name="attachment"></forge-file-input></form>`);
    const el = screen.container.querySelector('forge-file-input') as FileInputComponent;
    const form = screen.container.querySelector('form') as HTMLFormElement;
    await el.updateComplete;

    await selectFiles(el, [file('report.txt', 'hello')]);

    const submitted = new FormData(form).get('attachment') as File;
    expect(submitted.name).toBe('report.txt');
    expect(await submitted.text()).toBe('hello');
  });

  it('should submit every selected file when multiple', async () => {
    const screen = render(html`<form><forge-file-input label="Attachment" name="attachment" multiple></forge-file-input></form>`);
    const el = screen.container.querySelector('forge-file-input') as FileInputComponent;
    const form = screen.container.querySelector('form') as HTMLFormElement;
    await el.updateComplete;

    await selectFiles(el, [file('a.txt'), file('b.txt')]);

    expect((new FormData(form).getAll('attachment') as File[]).map(f => f.name)).toEqual(['a.txt', 'b.txt']);
  });

  it('should clear the selection when the form is reset', async () => {
    const screen = render(html`<form><forge-file-input label="Attachment" name="attachment" placeholder="None"></forge-file-input></form>`);
    const el = screen.container.querySelector('forge-file-input') as FileInputComponent;
    const form = screen.container.querySelector('form') as HTMLFormElement;
    await el.updateComplete;
    await selectFiles(el, [file('report.txt')]);

    form.reset();
    await el.updateComplete;
    await el.updateComplete;

    expect(el.files?.length).toBe(0);
    expect(getFileName(el).textContent?.trim()).toBe('None');
    expect(new FormData(form).get('attachment')).toBeNull();
  });

  describe('clear button', () => {
    const getClear = (el: FileInputComponent): HTMLElement | null => el.shadowRoot?.querySelector('[part="clear"]') ?? null;

    it('should not render the clear button by default', async () => {
      const { el } = await setup();
      await selectFiles(el, [file('report.txt')]);
      expect(el.clear).toBe(false);
      expect(getClear(el)).toBeNull();
    });

    it('should not render the clear button when no file is selected', async () => {
      const { el } = await setup(html`<forge-file-input label="Attachment" clear></forge-file-input>`);
      expect(getClear(el)).toBeNull();
    });

    it('should render the clear button when a file is selected', async () => {
      const { el } = await setup(html`<forge-file-input label="Attachment" clear></forge-file-input>`);
      await selectFiles(el, [file('report.txt')]);
      expect(getClear(el)).not.toBeNull();
    });

    it('should not render the clear button when disabled or readonly', async () => {
      const { el } = await setup(html`<forge-file-input label="Attachment" clear></forge-file-input>`);
      await selectFiles(el, [file('report.txt')]);
      el.disabled = true;
      await el.updateComplete;
      expect(getClear(el)).toBeNull();
      el.disabled = false;
      el.readonly = true;
      await el.updateComplete;
      expect(getClear(el)).toBeNull();
    });

    it('should clear the selected files and dispatch events when clicked', async () => {
      const { screen, el } = await setup(html`<forge-file-input label="Attachment" clear></forge-file-input>`);
      await selectFiles(el, [file('report.txt')]);
      const inputSpy = vi.fn();
      const changeSpy = vi.fn();
      el.addEventListener('input', inputSpy);
      el.addEventListener('change', changeSpy);

      await screen.getByRole('button', { name: 'Clear' }).click();
      await el.updateComplete;

      expect(el.value).toBe('');
      expect(el.files?.length).toBe(0);
      expect(getFileName(el).textContent?.trim()).toBe('');
      expect(inputSpy).toHaveBeenCalledTimes(1);
      expect(changeSpy).toHaveBeenCalledTimes(1);
      expect(getClear(el)).toBeNull();
    });
  });

  describe('capture', () => {
    it('should not set capture on the native input by default', async () => {
      const { el } = await setup();
      expect(el.capture).toBe('');
      expect(getControl(el).hasAttribute('capture')).toBe(false);
    });

    it.each(['user', 'environment'])('should forward capture="%s" to the native input', async capture => {
      const { el } = await setup(html`<forge-file-input label="Photo" accept="image/*" capture=${capture}></forge-file-input>`);
      expect(getControl(el).getAttribute('capture')).toBe(capture);
    });
  });

  describe('webkitdirectory', () => {
    it('should default to selecting files', async () => {
      const { el } = await setup();
      expect(el.webkitdirectory).toBe(false);
      expect(getControl(el).webkitdirectory).toBe(false);
    });

    it('should make the native input select a directory', async () => {
      const { el } = await setup(html`<forge-file-input label="Folder" webkitdirectory></forge-file-input>`);
      expect(getControl(el).webkitdirectory).toBe(true);
    });

    it('should submit every file of a directory even though multiple is not set', async () => {
      const screen = render(html`<form><forge-file-input name="folder" webkitdirectory></forge-file-input></form>`);
      const el = screen.container.querySelector('forge-file-input') as FileInputComponent;
      await el.updateComplete;
      await selectFiles(el, [file('a.txt'), file('b.txt')]);
      const submitted = new FormData(screen.container.querySelector('form') as HTMLFormElement).getAll('folder') as File[];
      expect(submitted.map(f => f.name)).toEqual(['a.txt', 'b.txt']);
    });

    it('should not submit more than one file without webkitdirectory or multiple', async () => {
      const screen = render(html`<form><forge-file-input name="folder"></forge-file-input></form>`);
      const el = screen.container.querySelector('forge-file-input') as FileInputComponent;
      await el.updateComplete;
      await selectFiles(el, [file('a.txt')]);
      expect(new FormData(screen.container.querySelector('form') as HTMLFormElement).getAll('folder')).toHaveLength(1);
    });
  });
});
