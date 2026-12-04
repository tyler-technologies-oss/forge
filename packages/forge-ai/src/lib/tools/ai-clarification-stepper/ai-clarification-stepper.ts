import { LitElement, PropertyValues, TemplateResult, html, nothing, unsafeCSS } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { IToolRenderer, ToolCall } from '../../types/index.js';
import type {
  AiClarificationAnswer,
  AiClarificationQuestion,
  AiClarificationStatus,
  AiClarificationStepperSubmitEventData
} from '../../ai-clarification-stepper/index.js';
import { type ClarificationStepperData, sanitizeQuestions } from './questions.js';

import '../../ai-clarification-stepper/ai-clarification-stepper.js';

import styles from './ai-clarification-stepper.scss?inline';

declare global {
  interface HTMLElementTagNameMap {
    'forge-ai-tool-clarification-stepper': ClarificationStepperToolElement;
  }

  interface HTMLElementEventMap {
    'forge-ai-tool-clarification-stepper-submit': CustomEvent<ClarificationStepperToolSubmitEventData>;
  }
}

/**
 * The tool result the renderer expects. `dismissed` marks a question that ended without the person answering.
 */
export interface ClarificationResult extends Record<string, unknown> {
  answers: AiClarificationAnswer[];
  dismissed?: boolean;
}

export interface ClarificationStepperToolSubmitEventData {
  /** The id of the tool call being answered. */
  toolCallId: string;
  answers: AiClarificationAnswer[];
}

/**
 * Clarification stepper tool renderer. Maps an `askClarification` tool call onto the presentational
 * `forge-ai-clarification-stepper` primitive and reports the person's answers in an event. Settling the tool call
 * with those answers is up to the host.
 *
 * @tag forge-ai-tool-clarification-stepper
 *
 * @event {CustomEvent<ClarificationStepperToolSubmitEventData>} forge-ai-tool-clarification-stepper-submit - Fired
 * when the person submits their answers. The stepper then waits for the call to complete. Call `preventDefault()`
 * when nothing is waiting for the answers, to keep the stepper editable.
 */
@customElement('forge-ai-tool-clarification-stepper')
export class ClarificationStepperToolElement extends LitElement implements IToolRenderer<ClarificationStepperData, ClarificationResult> {
  public static styles = unsafeCSS(styles);

  /** Tool call data containing the agent-provided questions and, once complete, the delivered answers. */
  @property({ attribute: false })
  public toolCall!: ToolCall<ClarificationStepperData, ClarificationResult>;

  /** The tool call whose answers were submitted, so a renderer reused for another call starts out editable. */
  @state()
  private _submittedId?: string;

  #questions: AiClarificationQuestion[] = [];
  #questionsKey = '';

  // The stepper resets on a new `questions` array, so rebuild only for another call or different arguments.
  public override willUpdate(changedProperties: PropertyValues<this>): void {
    if (!changedProperties.has('toolCall')) {
      return;
    }

    const raw = this.toolCall?.args?.questions;
    const key = JSON.stringify([this.toolCall?.id ?? null, raw ?? null]);
    if (key !== this.#questionsKey) {
      this.#questionsKey = key;
      this.#questions = sanitizeQuestions(raw);
    }
  }

  #handleSubmit(evt: CustomEvent<AiClarificationStepperSubmitEventData>): void {
    evt.stopPropagation();
    const toolCallId = this.toolCall.id;
    if (this._submittedId === toolCallId || this.toolCall.status !== 'executing') {
      return;
    }

    const submitEvent = new CustomEvent<ClarificationStepperToolSubmitEventData>('forge-ai-tool-clarification-stepper-submit', {
      detail: { toolCallId, answers: evt.detail.answers },
      bubbles: true,
      composed: true,
      cancelable: true
    });
    if (this.dispatchEvent(submitEvent)) {
      this._submittedId = toolCallId;
    }
  }

  get #deliveredAnswers(): AiClarificationAnswer[] {
    const result = this.toolCall.result;
    if (result?.dismissed) {
      return [];
    }

    return Array.isArray(result?.answers) ? result.answers : [];
  }

  get #status(): AiClarificationStatus {
    if (this.toolCall.status === 'complete') {
      return 'sent';
    }

    return this._submittedId === this.toolCall.id ? 'sending' : 'editing';
  }

  public override render(): TemplateResult | typeof nothing {
    // Arguments are incomplete until the call is `executing`, and a call that ended without completing cannot be answered.
    const status = this.toolCall?.status;
    if (!this.toolCall || status === 'pending' || status === 'parsing' || status === 'error' || status === 'cancelled') {
      return nothing;
    }

    return html`
      <forge-ai-clarification-stepper
        .questions=${this.#questions}
        .answers=${this.#deliveredAnswers}
        .status=${this.#status}
        @forge-ai-clarification-stepper-submit=${this.#handleSubmit}></forge-ai-clarification-stepper>
    `;
  }
}
