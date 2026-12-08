import { LitElement, PropertyValues, TemplateResult, html, nothing, unsafeCSS } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { IToolRenderer, ToolCall } from '../../types/index.js';
import type { AiFieldChange, AiFieldChangesApplyEventData, AiFieldChangesStatus } from '../../ai-field-changes/index.js';
import { type FieldChangesArgs, type FieldChangesResult, sanitizeChangeIds, sanitizeFieldChanges } from './changes.js';

import '../../ai-field-changes/ai-field-changes.js';

import styles from './ai-field-changes.scss?inline';

declare global {
  interface HTMLElementTagNameMap {
    'forge-ai-tool-field-changes': FieldChangesToolElement;
  }

  interface HTMLElementEventMap {
    'forge-ai-tool-field-changes-apply': CustomEvent<FieldChangesToolApplyEventData>;
  }
}

export interface FieldChangesToolApplyEventData {
  /** The id of the tool call being answered. */
  toolCallId: string;
  /** The changes the person kept. */
  accepted: AiFieldChange[];
  /** The changes the person rejected. */
  rejected: AiFieldChange[];
}

/**
 * Field changes tool renderer. Maps a tool call that proposes field changes onto the presentational
 * `forge-ai-field-changes` primitive, so the person can choose which to apply in one dialog, and reports their choice
 * in an event. Applying the accepted changes and settling the tool call are up to the host.
 *
 * @tag forge-ai-tool-field-changes
 *
 * @event {CustomEvent<FieldChangesToolApplyEventData>} forge-ai-tool-field-changes-apply - Fired when the person
 * applies their selection. The summary then waits for the call to complete. Call `preventDefault()` when nothing is
 * waiting for the answer, to keep the review open.
 */
@customElement('forge-ai-tool-field-changes')
export class FieldChangesToolElement extends LitElement implements IToolRenderer<FieldChangesArgs, FieldChangesResult> {
  public static styles = unsafeCSS(styles);

  /** Tool call data containing the proposed changes and, once complete, which were applied. */
  @property({ attribute: false })
  public toolCall!: ToolCall<FieldChangesArgs, FieldChangesResult>;

  /** The tool call whose selection was applied, so a renderer reused for another call starts out reviewing. */
  @state()
  private _appliedId?: string;

  #changes: AiFieldChange[] = [];
  #changesKey = '';

  // The primitive resets its selection on a new `changes` array, so rebuild only for another call or different arguments.
  public override willUpdate(changedProperties: PropertyValues<this>): void {
    if (!changedProperties.has('toolCall')) {
      return;
    }

    const raw = this.toolCall?.args?.changes;
    const key = JSON.stringify([this.toolCall?.id ?? null, raw ?? null]);
    if (key !== this.#changesKey) {
      this.#changesKey = key;
      this.#changes = sanitizeFieldChanges(raw);
    }
  }

  #handleApply(evt: CustomEvent<AiFieldChangesApplyEventData>): void {
    evt.stopPropagation();
    const toolCallId = this.toolCall.id;
    if (this._appliedId === toolCallId || this.toolCall.status !== 'executing') {
      evt.preventDefault();
      return;
    }

    const applyEvent = new CustomEvent<FieldChangesToolApplyEventData>('forge-ai-tool-field-changes-apply', {
      detail: { toolCallId, accepted: evt.detail.accepted, rejected: evt.detail.rejected },
      bubbles: true,
      composed: true,
      cancelable: true
    });

    if (this.dispatchEvent(applyEvent)) {
      this._appliedId = toolCallId;
    } else {
      evt.preventDefault();
    }
  }

  get #status(): AiFieldChangesStatus {
    if (this.toolCall.status === 'complete') {
      return 'applied';
    }

    return this._appliedId === this.toolCall.id ? 'applying' : 'reviewing';
  }

  public override render(): TemplateResult | typeof nothing {
    // Arguments are incomplete until the call is `executing`, and a call that ended without completing has no decision.
    const status = this.toolCall?.status;
    if (!this.toolCall || status === 'pending' || status === 'parsing' || status === 'error' || status === 'cancelled') {
      return nothing;
    }

    // A completed call records which changes were applied. Without that, such as a dismissed review or a result
    // restored from history without its value, there is nothing to record.
    const result = this.toolCall.result;
    if (status === 'complete' && (result?.dismissed || !Array.isArray(result?.accepted))) {
      return nothing;
    }

    return html`<forge-ai-field-changes
      .changes=${this.#changes}
      .status=${this.#status}
      .accepted=${sanitizeChangeIds(result?.accepted)}
      @forge-ai-field-changes-apply=${this.#handleApply}></forge-ai-field-changes>`;
  }
}
