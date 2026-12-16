import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { tylIconFolderOpen } from '@tylertech/tyler-icons';
import { html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { IconRegistry } from '../../icon/index.js';
import { StateLayerComponent } from '../../state-layer/index.js';
import { BaseInputComponent, InputControl, InputControlContext } from '../base/base-input.js';
import { INPUT_CONTROL_ID } from '../base/base-input-constants.js';
import { FILE_INPUT_TAG_NAME, FileInputCapture } from './file-input-constants.js';

import styles from './file-input.scss';

const INTERACTIVE_SELECTOR = 'a[href], button, input, select, textarea, label, [role="button"], [tabindex], forge-button, forge-icon-button';

declare global {
  interface HTMLElementTagNameMap {
    'forge-file-input': FileInputComponent;
  }
}

/**
 * @tag forge-file-input
 *
 * @summary An input that displays the name of the selected file and an icon that indicates files can be browsed.
 *
 * @description
 * Use a file input to let the user attach files to a form. The native file picker is used to choose files, and the selected
 * file names are shown in place of an editable control. The `value` follows the native file input (the file name prefixed with
 * `C:\fakepath\`), and the selected files are available through `files` and submitted with the form. Setting `value` to an
 * empty string clears the selection.
 *
 * @csspart file-name - The element that displays the selected file name(s), or the placeholder.
 * @csspart browse - The icon that opens the file picker when clicked.
 * @csspart state-layer - The state layer surface element.
 */
export class FileInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = FILE_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [StateLayerComponent];

  public static override styles = [super.styles, unsafeCSS(styles)];

  static {
    IconRegistry.define([tylIconFolderOpen]);
  }

  /**
   * A comma-separated list of the file types that the picker accepts, using the same tokens as the native `accept` attribute.
   * @default ''
   * @attribute
   */
  @property()
  public accept = '';

  /**
   * Whether more than one file can be selected.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public multiple = false;

  /**
   * Which camera or microphone a mobile browser should use to capture a new file instead of browsing for an existing one: `user` for the one that faces the user,
   * or `environment` for the one that faces away. The `accept` property decides whether it is a photo, video, or audio recording. Browsers that do not support it ignore it.
   * @default ''
   * @attribute
   */
  @property()
  public capture: FileInputCapture = '';

  /**
   * Whether the picker selects a directory instead of files. Every file in the selected directory is selected, and each one's `webkitRelativePath` is its path
   * inside the directory. The files are all submitted with the form, and the name of the directory is shown in place of the file names.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public webkitdirectory = false;

  /**
   * Hides the browse icon.
   * @default false
   * @attribute no-browse
   */
  @property({ type: Boolean, attribute: 'no-browse' })
  public noBrowse = false;

  @state() private _fileNames: string[] = [];

  #files: File[] = [];

  /** The files that the user has selected. */
  public get files(): FileList | null {
    return this.#getNativeInput()?.files ?? null;
  }

  /** Opens the file picker. Does nothing when the input is disabled or read only. */
  public browse(): void {
    if (this.disabled || this.readonly) {
      return;
    }
    this.#getNativeInput()?.click();
  }

  /** @ignore */
  public override formResetCallback(): void {
    super.formResetCallback();
    this.value = '';
  }

  /** @ignore */
  public override formStateRestoreCallback(): void {
    this.value = '';
  }

  public override firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    this.renderRoot.querySelector('.container')?.addEventListener('click', this.#onContainerClick);
  }

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    const input = this.#getNativeInput();
    if (input && this.value === '' && input.value !== '') {
      input.value = '';
      this.#syncFiles(input);
    }
  }

  protected override _supportsList(): boolean {
    return false;
  }

  protected override _supportsClear(): boolean {
    return true;
  }

  protected override _getFormValue(): File | FormData | null {
    if (!this.#files.length) {
      return null;
    }
    if (!this.multiple && !this.webkitdirectory) {
      return this.#files[0];
    }
    const data = new FormData();
    this.#files.forEach(file => data.append(this.name, file, file.webkitRelativePath || file.name));
    return data;
  }

  protected override _renderControl(context: InputControlContext): TemplateResult {
    return html`
      <input
        id=${INPUT_CONTROL_ID}
        class="control"
        part="control"
        type="file"
        name=${ifDefined(this.name || undefined)}
        accept=${ifDefined(this.accept || undefined)}
        capture=${ifDefined(this.capture || undefined)}
        aria-label=${ifDefined(context.ariaLabel)}
        aria-invalid=${ifDefined(context.invalid ? 'true' : undefined)}
        ?multiple=${this.multiple}
        ?webkitdirectory=${this.webkitdirectory}
        ?disabled=${context.disabled}
        ?required=${this.required}
        @click=${this.#onControlClick}
        @input=${(event: Event) => this.#onFilesChange(event, context.onInput)}
        @change=${(event: Event) => this.#onFilesChange(event, context.onChange)}
        @blur=${context.onBlur} />
      <div class=${classMap({ 'file-name': true, empty: !this._fileNames.length })} part="file-name" aria-hidden="true">${this.#getDisplayText()}</div>
      <forge-state-layer exportparts="surface:state-layer" ?disabled=${context.disabled || this.readonly}></forge-state-layer>
    `;
  }

  protected override _updateControl(control: InputControl, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    const input = control as HTMLInputElement;
    this.#syncFiles(input);
    if (this.value !== input.value) {
      this.value = input.value;
    }
  }

  protected override _getInputAccessory(): TemplateResult | typeof nothing {
    if (this.noBrowse) {
      return nothing;
    }
    return html`<forge-icon class="browse" part="browse" name="folder_open" aria-hidden="true"></forge-icon>`;
  }

  #getNativeInput(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>(`#${INPUT_CONTROL_ID}`) ?? null;
  }

  #getDisplayText(): string {
    if (!this._fileNames.length) {
      return this.placeholder;
    }
    if (this.webkitdirectory) {
      const [directory] = (this.#files[0]?.webkitRelativePath ?? '').split('/');
      return directory ? `${directory} (${this.#files.length} ${this.#files.length === 1 ? 'file' : 'files'})` : `${this.#files.length} files selected`;
    }
    return this._fileNames.length === 1 ? this._fileNames[0] : `${this._fileNames.length} files selected`;
  }

  #syncFiles(control: HTMLInputElement): void {
    const files = Array.from(control.files ?? []);
    const unchanged = files.length === this.#files.length && files.every((file, index) => file === this.#files[index]);
    if (unchanged) {
      return;
    }
    this.#files = files;
    this._fileNames = files.map(file => file.name);
  }

  readonly #onContainerClick = (event: Event): void => {
    const container = event.currentTarget as HTMLElement;
    const interactive = event
      .composedPath()
      .slice(0, event.composedPath().indexOf(container))
      .some(node => node instanceof Element && (node.id === INPUT_CONTROL_ID || node.matches(INTERACTIVE_SELECTOR)));
    if (!interactive) {
      this.browse();
    }
  };

  readonly #onControlClick = (event: Event): void => {
    if (this.readonly) {
      event.preventDefault();
    }
  };

  #onFilesChange(event: Event, handler: (event: Event) => void): void {
    this.#syncFiles(event.target as HTMLInputElement);
    handler(event);
  }
}

tryDefine(FILE_INPUT_TAG_NAME, FileInputComponent);
