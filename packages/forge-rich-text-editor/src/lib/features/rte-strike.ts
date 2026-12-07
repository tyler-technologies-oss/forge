import { consume } from '@lit/context';
import { Strike } from '@tiptap/extension-strike';
import { IconRegistry } from '@tylertech/forge';
import { tylIconFormatStrikethrough } from '@tylertech/tyler-icons';
import { html, LitElement, PropertyValues, TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { CUSTOM_ELEMENT_NAME_PROPERTY } from '@tylertech/forge-core';
import { attachEditorContextRoot, editorContext, EditorContext } from '../editor-context.js';
import { IRichTextEditorFeature } from './rich-text-editor-feature.js';
import { FEATURE_EXTENSIONS } from '../extensions/feature-extensions.js';
import { featureHostStyles } from './core/feature-styles.js';

import './core/rte-tool-button.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-rte-strike': RteStrikeComponent;
  }
}

export const RTE_STRIKE_TAG_NAME: keyof HTMLElementTagNameMap = 'forge-rte-strike';

/**
 * @tag forge-rte-strike
 *
 * @summary
 * Provides a strikethrough text formatting button for the rich text editor.
 *
 * @description
 * The strikethrough feature component renders a toolbar button that allows users to apply or
 * remove strikethrough formatting to selected text. The button shows an active state when the
 * cursor is positioned within strikethrough text. The feature announces state changes to screen
 * readers for accessibility.
 *
 * @dependency forge-rte-tool-button
 *
 * @property {string} [label='Strikethrough'] - The accessible label for the strikethrough button.
 *
 * @attribute {string} label - The accessible label for the strikethrough button.
 */
@customElement(RTE_STRIKE_TAG_NAME)
export class RteStrikeComponent extends LitElement implements IRichTextEditorFeature {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = RTE_STRIKE_TAG_NAME;

  static {
    IconRegistry.define(tylIconFormatStrikethrough);
  }

  public static override styles = featureHostStyles;

  /**
   * The accessible label for the button.
   * @default 'Strikethrough'
   * @attribute
   */
  @property({ type: String })
  public label = 'Strikethrough';

  public readonly extensions = FEATURE_EXTENSIONS.strike;

  @state()
  @consume({ context: editorContext, subscribe: true })
  private readonly _editorContext!: EditorContext;

  public override connectedCallback(): void {
    attachEditorContextRoot(this);
    super.connectedCallback();
  }

  public firstUpdated(_changedProperties: PropertyValues<this>): void {
    this._editorContext?.registerFeature(this);
  }

  public override render(): TemplateResult {
    return html`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${tylIconFormatStrikethrough.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Strike.name)}></forge-rte-tool-button>
    `;
  }

  private async _toggle(_evt: CustomEvent): Promise<void> {
    try {
      const wasActive = this._editorContext.isActive(Strike.name);
      const success = this._editorContext.editor?.chain().focus().toggleStrike().run();

      if (success) {
        const message = wasActive ? 'Strikethrough removed' : 'Strikethrough applied';
        this._editorContext.announce(message);
      } else {
        console.warn('[RTE Strike] Command execution failed');
      }
    } catch (error) {
      console.error('[RTE Strike] Error toggling strike:', error);
    }
  }
}
