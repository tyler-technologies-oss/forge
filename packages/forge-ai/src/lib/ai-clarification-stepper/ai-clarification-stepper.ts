import { LitElement, PropertyValues, TemplateResult, html, nothing, unsafeCSS } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { when } from 'lit/directives/when.js';

import { generateUniqueId } from '../utils/dom.js';
import styles from './ai-clarification-stepper.scss?inline';

declare global {
  interface HTMLElementTagNameMap {
    'forge-ai-clarification-stepper': AiClarificationStepperComponent;
  }

  interface HTMLElementEventMap {
    'forge-ai-clarification-stepper-submit': CustomEvent<AiClarificationStepperSubmitEventData>;
  }
}

export const AiClarificationStepperComponentTagName: keyof HTMLElementTagNameMap = 'forge-ai-clarification-stepper';

const CUSTOM_INDEX = -1;

export interface AiClarificationOption {
  /** Text shown for the option. */
  label: string;
  /** Value reported in the submit event when this option is chosen. */
  value: string;
  /** Marks the option as the agent's recommended answer. It is preselected and labeled. */
  recommended?: boolean;
}

export interface AiClarificationQuestion {
  /** Unique identifier for the question, reported back with its answer. */
  id: string;
  /** The question the agent needs settled. */
  question: string;
  /** The answers to choose from. Expected to be 2-4 options with exactly one recommended. A question with none is skipped. */
  options: AiClarificationOption[];
  /** Whether to offer a "Something else" option, an editable text field for a typed answer. Defaults to `true`. */
  allowCustom?: boolean;
}

export interface AiClarificationAnswer {
  questionId: string;
  /** The chosen option's `value`, or the typed text when `custom` is `true`. */
  value: string;
  /** The chosen option's `label`, or the typed text when `custom` is `true`. */
  label: string;
  /** Whether the person typed their own answer instead of picking an option. */
  custom: boolean;
}

export interface AiClarificationStepperSubmitEventData {
  answers: AiClarificationAnswer[];
}

/**
 * `editing` until submitted, `sending` while the host delivers the answers, `sent` once delivered.
 */
export type AiClarificationStatus = 'editing' | 'sending' | 'sent';

function hasOptions(question: AiClarificationQuestion): boolean {
  return (question.options?.length ?? 0) > 0;
}

/**
 * The recommended answer to each question, or its first option where none is marked. Questions with no options are
 * skipped.
 */
export function recommendedAnswers(questions: AiClarificationQuestion[]): AiClarificationAnswer[] {
  return questions.filter(hasOptions).map(question => {
    const option = question.options.find(candidate => candidate.recommended) ?? question.options[0];
    return { questionId: question.id, value: option.value, label: option.label, custom: false };
  });
}

/**
 * @tag forge-ai-clarification-stepper
 *
 * @summary Inline stepper an agent uses to have a person settle a few interpretive choices before it continues.
 *
 * @description
 * Walks one question per step, with a "Step N of M" counter beside the question. Every question has a recommended
 * option that is shown first and preselected, and unless a question opts out, a "Something else" option that is
 * itself an editable text field for a typed answer. Typing in the field, or pressing it with a pointer, selects it;
 * tabbing through it does not. Typing while its radio has focus moves into the field. On the first step only, the "Choose recommended for all" button submits every
 * recommended answer at once. Enter on an option or in the text field moves to the next step but never submits.
 * The final step's forward action submits the full set of answers. Keyboard hints in the footer show these keys.
 * A question with no options is skipped. Once sent, a polite status message announces that the answers were sent.
 *
 * This is content in the conversation rather than an overlay: it does not trap focus and does not respond
 * to Escape.
 *
 * @property {AiClarificationQuestion[]} questions - The questions to step through
 * @property {AiClarificationAnswer[]} answers - The submitted answers, shown against their questions once `status` is `sent`
 * @property {AiClarificationStatus} status - `editing` until submitted, `sending` while the answers are delivered, then `sent`
 *
 * @cssproperty --forge-ai-clarification-stepper-marker-background - The resting background of each number square.
 *
 * @event {CustomEvent<AiClarificationStepperSubmitEventData>} forge-ai-clarification-stepper-submit - Fired
 * with every answer when the person finishes the last step or presses "Choose recommended for all".
 */
@customElement(AiClarificationStepperComponentTagName)
export class AiClarificationStepperComponent extends LitElement {
  public static override styles = unsafeCSS(styles);

  /** The questions to step through, one per step. */
  @property({ attribute: false })
  public questions: AiClarificationQuestion[] = [];

  /** The submitted answers, shown against their questions once `status` is `sent`. */
  @property({ attribute: false })
  public answers: AiClarificationAnswer[] = [];

  /** `sending` disables every control; `sent` shows only the submitted `answers`. */
  @property({ reflect: true })
  public status: AiClarificationStatus = 'editing';

  @state()
  private _stepIndex = 0;

  @state()
  private _selections: Record<string, number> = {};

  @state()
  private _customText: Record<string, string> = {};

  readonly #uid = generateUniqueId('clarification');
  #steps: AiClarificationQuestion[] = [];
  #focusChosenOption = false;
  #wasEditable = false;

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    if (changedProperties.has('questions')) {
      this.#steps = this.questions.filter(hasOptions);
      this.#reset();
    }

    if (this.status !== 'sent') {
      this.#wasEditable = true;
    }
  }

  public override updated(): void {
    if (!this.#focusChosenOption) {
      return;
    }

    this.#focusChosenOption = false;
    this.shadowRoot?.querySelector<HTMLElement>('.options input[type="radio"]:checked')?.focus();
  }

  #reset(): void {
    this._stepIndex = 0;
    this._customText = {};
    this._selections = Object.fromEntries(
      this.#steps.map(question => [
        question.id,
        Math.max(
          0,
          question.options.findIndex(option => option.recommended)
        )
      ])
    );
  }

  get #isLocked(): boolean {
    return this.status !== 'editing';
  }

  get #currentQuestion(): AiClarificationQuestion | undefined {
    return this.#steps[this._stepIndex];
  }

  get #isFirstStep(): boolean {
    return this._stepIndex === 0;
  }

  get #isLastStep(): boolean {
    return this._stepIndex === this.#steps.length - 1;
  }

  get #enterShortcut(): string | undefined {
    return this.#isLastStep ? undefined : 'Enter';
  }

  get #hasRecommended(): boolean {
    return this.#steps.some(question => question.options.some(option => option.recommended));
  }

  // Selections are keyed by the original index, so display order never changes which option an answer refers to.
  #orderedOptions(question: AiClarificationQuestion): { option: AiClarificationOption; index: number }[] {
    const entries = question.options.map((option, index) => ({ option, index }));
    return [...entries.filter(entry => entry.option.recommended), ...entries.filter(entry => !entry.option.recommended)];
  }

  #isCustom(question: AiClarificationQuestion): boolean {
    return this._selections[question.id] === CUSTOM_INDEX;
  }

  #customValue(question: AiClarificationQuestion): string {
    return (this._customText[question.id] ?? '').trim();
  }

  #isAnswered(question: AiClarificationQuestion): boolean {
    return !this.#isCustom(question) || this.#customValue(question).length > 0;
  }

  #pickedAnswerFor(question: AiClarificationQuestion): AiClarificationAnswer {
    if (this.#isCustom(question)) {
      const text = this.#customValue(question);
      return { questionId: question.id, value: text, label: text, custom: true };
    }

    const option = question.options[this._selections[question.id]];
    return { questionId: question.id, value: option.value, label: option.label, custom: false };
  }

  #submit(answers: AiClarificationAnswer[]): void {
    this.dispatchEvent(
      new CustomEvent<AiClarificationStepperSubmitEventData>('forge-ai-clarification-stepper-submit', {
        detail: { answers },
        bubbles: true,
        composed: true
      })
    );
  }

  // Focus lands on the step's chosen option, so arrows and Enter work at once; the group label announces the step.
  #goTo(index: number): void {
    this.#focusChosenOption = true;
    this._stepIndex = index;
  }

  #handleNext(): void {
    if (this.#isLocked) {
      return;
    }

    if (this.#isLastStep) {
      this.#submit(this.#steps.map(question => this.#pickedAnswerFor(question)));
      return;
    }

    this.#goTo(this._stepIndex + 1);
  }

  #handleBack(): void {
    this.#goTo(this._stepIndex - 1);
  }

  #handleOptionChange(question: AiClarificationQuestion, index: number): void {
    this._selections = { ...this._selections, [question.id]: index };
  }

  #handleRecommendedForAll(): void {
    if (this.#isLocked) {
      return;
    }

    this.#submit(recommendedAnswers(this.#steps));
  }

  #focusCustomInput(): void {
    this.shadowRoot?.querySelector<HTMLInputElement>('.custom-input')?.focus();
  }

  // Focus moves now rather than after the next render: clicking a radio that is already checked fires no `change`.
  // Keyboard selection reports a click with no detail; leave it alone so arrow navigation keeps working.
  #handleCustomRadioClick(evt: MouseEvent): void {
    if (evt.detail > 0) {
      this.#focusCustomInput();
    }
  }

  // Only a pointer selects on its own: a keyboard user tabbing through the field keeps their current answer.
  #handleCustomPointerDown(question: AiClarificationQuestion): void {
    if (this.#isLocked || this.#isCustom(question)) {
      return;
    }

    this.#handleOptionChange(question, CUSTOM_INDEX);
  }

  #handleCustomInput(question: AiClarificationQuestion, evt: Event): void {
    this._customText = { ...this._customText, [question.id]: (evt.target as HTMLInputElement).value };
    if (!this.#isCustom(question)) {
      this.#handleOptionChange(question, CUSTOM_INDEX);
    }
  }

  // Enter on an option or in the text field moves forward but never submits, so a fast typist cannot skip the remaining
  // questions.
  #handleEnterKeydown(question: AiClarificationQuestion, evt: KeyboardEvent): void {
    if (evt.key !== 'Enter' || evt.isComposing) {
      return;
    }

    evt.preventDefault();
    if (!this.#isLastStep && this.#isAnswered(question)) {
      this.#handleNext();
    }
  }

  // Typing on the focused radio starts the answer: focus moves before the key is handled, so the character lands in
  // the field. Arrows, Space, Tab, Enter, and shortcuts keep their usual meaning.
  #handleCustomRadioKeydown(question: AiClarificationQuestion, evt: KeyboardEvent): void {
    const isCharacter = evt.key.length === 1 && evt.key !== ' ';
    if (isCharacter && !evt.isComposing && !evt.ctrlKey && !evt.metaKey && !evt.altKey) {
      this.#focusCustomInput();
      return;
    }

    this.#handleEnterKeydown(question, evt);
  }

  readonly #divider = html`<hr class="forge-divider" aria-hidden="true" />`;

  #renderMarker(config: { radio: TemplateResult; position: number; showEditIcon?: boolean }): TemplateResult {
    const { radio, position, showEditIcon = false } = config;
    return html`
      <span class="option-marker">
        ${radio}
        <span class="option-index" aria-hidden="true">${showEditIcon ? this.#editIcon : position}</span>
      </span>
    `;
  }

  readonly #editIcon = html`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="forge-icon" aria-hidden="true">
      <path
        d="m14.06 9 .94.94L5.92 19H5v-.92zm3.6-6c-.25 0-.51.1-.7.29l-1.83 1.83 3.75 3.75 1.83-1.83c.39-.39.39-1.04 0-1.41l-2.34-2.34c-.2-.2-.45-.29-.71-.29m-3.6 3.19L3 17.25V21h3.75L17.81 9.94z" />
    </svg>
  `;

  #renderOption(config: { question: AiClarificationQuestion; option: AiClarificationOption; index: number; position: number }): TemplateResult {
    const { question, option, index, position } = config;
    const radio = html`
      <input
        type="radio"
        name="${this.#uid}-${question.id}"
        ?disabled=${this.#isLocked}
        aria-keyshortcuts=${ifDefined(this.#enterShortcut)}
        .checked=${this._selections[question.id] === index}
        @change=${() => this.#handleOptionChange(question, index)}
        @keydown=${(evt: KeyboardEvent) => this.#handleEnterKeydown(question, evt)} />
    `;

    return html`
      <label class="option">
        ${this.#renderMarker({ radio, position })}
        <span class="option-label">${option.label}</span>
        ${when(option.recommended, () => html`<span class="option-recommended">· Recommended</span>`)}
      </label>
    `;
  }

  #renderCustomOption(config: { question: AiClarificationQuestion; position: number }): TemplateResult {
    const { question, position } = config;
    const selected = this.#isCustom(question);
    const radio = html`
      <input
        type="radio"
        name="${this.#uid}-${question.id}"
        aria-label="Something else"
        aria-keyshortcuts=${ifDefined(this.#enterShortcut)}
        ?disabled=${this.#isLocked}
        .checked=${selected}
        @click=${this.#handleCustomRadioClick}
        @change=${() => this.#handleOptionChange(question, CUSTOM_INDEX)}
        @keydown=${(evt: KeyboardEvent) => this.#handleCustomRadioKeydown(question, evt)} />
    `;

    return html`
      <div class="option option--custom forge-field">
        ${this.#renderMarker({ radio, position, showEditIcon: selected })}
        <input
          class="custom-input"
          type="text"
          placeholder="Something else"
          aria-label="Something else: ${question.question}"
          aria-keyshortcuts=${ifDefined(this.#enterShortcut)}
          ?disabled=${this.#isLocked}
          .value=${this._customText[question.id] ?? ''}
          @pointerdown=${() => this.#handleCustomPointerDown(question)}
          @input=${(evt: Event) => this.#handleCustomInput(question, evt)}
          @keydown=${(evt: KeyboardEvent) => this.#handleEnterKeydown(question, evt)} />
      </div>
    `;
  }

  // A button outside the radio group, so arrowing through the options can never submit.
  #renderRecommendedForAll(position: number): TemplateResult {
    return html`
      ${this.#divider}
      <button type="button" class="option option--auto" ?disabled=${this.#isLocked} @click=${this.#handleRecommendedForAll}>
        <span class="option-marker">
          <span class="option-index" aria-hidden="true">${position}</span>
        </span>
        <span class="option-label">Choose recommended for all</span>
        <span class="auto-badge forge-badge">Auto</span>
      </button>
      ${this.#divider}
    `;
  }

  get #summary(): TemplateResult | typeof nothing {
    // A previous step always has an answer: "Next" is disabled while a typed answer is empty.
    const labels = this.#steps.slice(0, this._stepIndex).map(question => this.#pickedAnswerFor(question).label);

    return labels.length > 0 ? html`<p class="summary">${labels.join(' • ')}</p>` : nothing;
  }

  // Visual only: the radio group already announces arrow navigation, and Enter is exposed with `aria-keyshortcuts`.
  get #keyHints(): TemplateResult {
    return html`
      <div class="key-hints" aria-hidden="true">
        <span class="key-hint">
          <kbd class="kbd"><kbd class="kbd-key">↑</kbd><kbd class="kbd-key">↓</kbd></kbd>
          Navigate
        </span>
        ${when(
          !this.#isLastStep,
          () => html`
            <span class="key-hint">
              <kbd class="kbd"><kbd class="kbd-key">Enter</kbd></kbd>
              Next
            </span>
          `
        )}
      </div>
    `;
  }

  #renderActions(question: AiClarificationQuestion): TemplateResult {
    return html`
      <div class="actions">
        ${this.#keyHints}
        <div class="actions-end">
          ${when(
            !this.#isFirstStep,
            () => html` <button type="button" class="back-button forge-button" ?disabled=${this.#isLocked} @click=${this.#handleBack}>Back</button> `
          )}
          <button
            type="button"
            class="next-button forge-button forge-button--tonal"
            ?disabled=${this.#isLocked || !this.#isAnswered(question)}
            @click=${this.#handleNext}>
            ${this.#isLastStep ? 'Run' : 'Next'}
          </button>
        </div>
      </div>
    `;
  }

  // An answer with no matching question is still shown, so the record is never shorter than what was sent.
  get #record(): TemplateResult | typeof nothing {
    if (this.answers.length === 0) {
      return nothing;
    }

    return html`
      <div class="stepper stepper--sent">
        <dl class="record">
          ${this.answers.map(answer => {
            const question = this.questions.find(candidate => candidate.id === answer.questionId)?.question;
            return html`
              <div class="record-item">
                ${when(question, () => html`<dt class="record-question">${question}</dt>`)}
                <dd class="record-answer">${answer.label}</dd>
              </div>
            `;
          })}
        </dl>
      </div>
    `;
  }

  // Only a stepper that was answered here announces; one restored as already sent stays quiet.
  get #announcement(): string {
    return this.status === 'sent' && this.#wasEditable && this.answers.length > 0 ? 'Answers sent' : '';
  }

  // Rendered in every state, so the message is a change to an existing live region and is announced.
  get #statusRegion(): TemplateResult {
    return html`<div class="sr-only" role="status">${this.#announcement}</div>`;
  }

  public override render(): TemplateResult {
    return html`${this.#content}${this.#statusRegion}`;
  }

  get #content(): TemplateResult | typeof nothing {
    if (this.status === 'sent') {
      return this.#record;
    }

    const question = this.#currentQuestion;
    if (!question) {
      return nothing;
    }

    const counterId = `${this.#uid}-counter`;
    const questionId = `${this.#uid}-question`;
    const hasCustom = question.allowCustom ?? true;
    const customPosition = question.options.length + 1;
    const autoPosition = customPosition + (hasCustom ? 1 : 0);

    return html`
      <div class="stepper" aria-busy=${ifDefined(this.status === 'sending' ? 'true' : undefined)}>
        <div class="header">
          <h3 id=${questionId} class="question">${question.question}</h3>
          <p id=${counterId} class="counter">Step ${this._stepIndex + 1} of ${this.#steps.length}</p>
        </div>
        <div class="choices">
          <!-- Fresh radios per step: a reused, still-checked radio renamed into the next group would uncheck its answer. -->
          ${keyed(
            question.id,
            html`
              <div class="options" role="radiogroup" aria-labelledby="${questionId} ${counterId}">
                ${this.#orderedOptions(question).map(({ option, index }, order) => this.#renderOption({ question, option, index, position: order + 1 }))}
                ${when(hasCustom, () => this.#renderCustomOption({ question, position: customPosition }))}
              </div>
            `
          )}
          ${when(this.#isFirstStep && this.#hasRecommended, () => this.#renderRecommendedForAll(autoPosition))}
        </div>
        ${this.#summary} ${this.#renderActions(question)}
      </div>
    `;
  }
}
