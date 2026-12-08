import { LitElement, PropertyValues, TemplateResult, html, nothing, unsafeCSS } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { live } from 'lit/directives/live.js';
import { when } from 'lit/directives/when.js';

import '../ai-modal/ai-modal.js';

import styles from './ai-field-changes.scss?inline';

declare global {
  interface HTMLElementTagNameMap {
    'forge-ai-field-changes': AiFieldChangesComponent;
  }

  interface HTMLElementEventMap {
    'forge-ai-field-changes-apply': CustomEvent<AiFieldChangesApplyEventData>;
  }
}

export const AiFieldChangesComponentTagName: keyof HTMLElementTagNameMap = 'forge-ai-field-changes';

/** A field value as the person sees it on the page. `null` means the field has no value. */
export type AiFieldChangeValue = string | number | boolean | null;

export interface AiFieldChange {
  /** Identifies the field on the page. Unique within `changes`. */
  id: string;
  /** The field's visible label. */
  label: string;
  /** Where the field lives on the page, such as a tab, accordion or form section. Changes are grouped by it. */
  section?: string;
  /** The field's current value. */
  before?: AiFieldChangeValue;
  /** The value the agent proposes. */
  after?: AiFieldChangeValue;
}

/**
 * Where the review is: the person is choosing which changes to apply, their choice is being applied, or it has been
 * applied and the component is a read-only record.
 */
export type AiFieldChangesStatus = 'reviewing' | 'applying' | 'applied';

export interface AiFieldChangesApplyEventData {
  /** The changes the person kept. */
  accepted: AiFieldChange[];
  /** The changes the person rejected. */
  rejected: AiFieldChange[];
}

interface FieldChangeGroup {
  section?: string;
  changes: AiFieldChange[];
}

interface CheckboxConfig {
  checked: boolean;
  indeterminate?: boolean;
  label: string;
  onChange: (evt: Event) => void;
}

const EMPTY_VALUE_TEXT = 'Empty';
const TRUE_VALUE_TEXT = 'Yes';
const FALSE_VALUE_TEXT = 'No';
const RECORD_HEADING = 'Applied changes';

function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/**
 * @tag forge-ai-field-changes
 *
 * @summary An inline summary of field changes an agent proposes, with a dialog where the person picks which to apply.
 *
 * @description
 * Use it when an agent wants to change many fields at once, so the person can review every change in one place
 * instead of hunting through tabs, accordions and long forms. The summary shows how many changes are proposed and the
 * sections they are in. "Review changes" opens a modal dialog with a table per section, each field's current value
 * beside the proposed one. Every change starts selected; the person clears the ones to reject and applies the rest.
 * Applying fires an event with the accepted and rejected changes for the host to act on. Once `status` is `applied`,
 * the component is a read-only record of which changes were applied.
 *
 * @event {CustomEvent<AiFieldChangesApplyEventData>} forge-ai-field-changes-apply - Fired when the person applies their
 * selection. The dialog then closes. Call `preventDefault()` to keep it open.
 */
@customElement(AiFieldChangesComponentTagName)
export class AiFieldChangesComponent extends LitElement {
  public static override styles = unsafeCSS(styles);

  /** The proposed changes, in the order to list them. */
  @property({ attribute: false })
  public changes: AiFieldChange[] = [];

  /** Title of the dialog while reviewing, also its accessible label. Once applied, the record is titled "Applied changes". */
  @property({ type: String })
  public heading = 'Review proposed changes';

  /** Whether the dialog is open. */
  @property({ type: Boolean })
  public open = false;

  /** Where the review is. The person can only change the selection while `reviewing`. */
  @property({ type: String })
  public status: AiFieldChangesStatus = 'reviewing';

  /** The ids of the changes that were applied, shown once `status` is `applied`. */
  @property({ attribute: false })
  public accepted: string[] = [];

  @state()
  private _rejectedIds = new Set<string>();

  // The dialog is rendered from the first time it opens, so a thread full of past changes stays light.
  #dialogRendered = false;

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    if (changedProperties.has('changes')) {
      this._rejectedIds = new Set();
    }

    if (changedProperties.has('open') && this.open) {
      this.#dialogRendered = true;
    }
  }

  /** Opens the dialog. */
  public show(): void {
    this.open = true;
  }

  /** Closes the dialog. While reviewing, the selection is kept for the next time it opens. */
  public close(): void {
    this.open = false;
  }

  get #isReviewing(): boolean {
    return this.status === 'reviewing';
  }

  get #dialogHeading(): string {
    return this.#isReviewing ? this.heading : RECORD_HEADING;
  }

  #isSelected(change: AiFieldChange): boolean {
    return this.#isReviewing ? !this._rejectedIds.has(change.id) : this.accepted.includes(change.id);
  }

  get #selectedCount(): number {
    return this.changes.filter(change => this.#isSelected(change)).length;
  }

  #setSelected(changes: AiFieldChange[], selected: boolean): void {
    const rejected = new Set(this._rejectedIds);
    for (const { id } of changes) {
      if (selected) {
        rejected.delete(id);
      } else {
        rejected.add(id);
      }
    }
    this._rejectedIds = rejected;
  }

  // Selects every change in the list unless all already are, in which case it clears them.
  #toggleAll(changes: AiFieldChange[]): void {
    this.#setSelected(
      changes,
      changes.some(change => !this.#isSelected(change))
    );
  }

  #handleApply(): void {
    const accepted = this.changes.filter(change => this.#isSelected(change));
    const rejected = this.changes.filter(change => !this.#isSelected(change));
    const applyEvent = new CustomEvent<AiFieldChangesApplyEventData>('forge-ai-field-changes-apply', {
      detail: { accepted, rejected },
      bubbles: true,
      composed: true,
      cancelable: true
    });

    if (this.dispatchEvent(applyEvent)) {
      this.close();
    }
  }

  #handleModalClose(evt: Event): void {
    evt.stopPropagation();
    this.open = false;
  }

  #stopPropagation(evt: Event): void {
    evt.stopPropagation();
  }

  get #groups(): FieldChangeGroup[] {
    const ungrouped: FieldChangeGroup = { changes: [] };
    const sections = new Map<string, FieldChangeGroup>();

    for (const change of this.changes) {
      if (!change.section) {
        ungrouped.changes.push(change);
        continue;
      }

      const group = sections.get(change.section) ?? { section: change.section, changes: [] };
      group.changes.push(change);
      sections.set(change.section, group);
    }

    const groups = [...sections.values()];
    return ungrouped.changes.length ? [ungrouped, ...groups] : groups;
  }

  get #summaryTitle(): string {
    const total = this.changes.length;
    if (this.status === 'applying') {
      return 'Applying changes…';
    }

    if (this.#isReviewing) {
      return plural(total, 'proposed change');
    }

    const applied = this.#selectedCount;
    if (applied === 0) {
      return 'No changes applied';
    }

    return applied === total ? `Updated ${plural(total, 'field')}` : `Updated ${applied} of ${plural(total, 'field')}`;
  }

  get #summarySections(): string {
    return [...new Set(this.changes.flatMap(change => (change.section ? [change.section] : [])))].join(', ');
  }

  readonly #editIcon = html`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.71 7.04c.39-.39.39-1.04 0-1.41l-2.34-2.34c-.37-.39-1.02-.39-1.41 0l-1.84 1.83 3.75 3.75M3 17.25V21h3.75L17.81 9.93l-3.75-3.75z" />
    </svg>
  `;

  readonly #closeIcon = html`
    <svg class="forge-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
    </svg>
  `;

  get #summary(): TemplateResult {
    const sections = this.#summarySections;

    return html`
      <div class="summary">
        <span class="summary-icon">${this.#editIcon}</span>
        <span class="summary-text">
          <span class="summary-title" role="status">${this.#summaryTitle}</span>
          ${when(sections, () => html`<span class="summary-sections">${sections}</span>`)}
        </span>
        ${when(
          this.status !== 'applying',
          () => html`
            <button type="button" class="review-button forge-button forge-button--outlined" @click=${this.show}>
              ${this.#isReviewing ? 'Review changes' : 'View changes'}
            </button>
          `
        )}
      </div>
    `;
  }

  #renderCheckbox({ checked, indeterminate = false, label, onChange }: CheckboxConfig): TemplateResult {
    return html`
      <span class="forge-checkbox">
        <input
          type="checkbox"
          aria-label=${label}
          .checked=${live(checked)}
          .indeterminate=${live(indeterminate)}
          ?disabled=${!this.#isReviewing}
          @change=${onChange} />
        <span class="forge-checkbox__icon"></span>
      </span>
    `;
  }

  #renderGroupCheckbox(changes: AiFieldChange[], label: string): TemplateResult {
    const selected = changes.filter(change => this.#isSelected(change)).length;

    return this.#renderCheckbox({
      checked: selected === changes.length,
      indeterminate: selected > 0 && selected < changes.length,
      label,
      onChange: () => this.#toggleAll(changes)
    });
  }

  #renderValue(value: AiFieldChangeValue | undefined): TemplateResult {
    if (typeof value === 'boolean') {
      return html`<span class="value">${value ? TRUE_VALUE_TEXT : FALSE_VALUE_TEXT}</span>`;
    }

    const text = value === null || value === undefined ? '' : String(value);
    return text.trim() ? html`<span class="value">${text}</span>` : html`<span class="empty-value">${EMPTY_VALUE_TEXT}</span>`;
  }

  #renderChange(change: AiFieldChange): TemplateResult {
    const selected = this.#isSelected(change);

    return html`
      <tr class=${classMap({ 'forge-table-row': true, 'forge-table-body__row': true, 'change-row--rejected': !selected })} role="row">
        <td class="forge-table-cell forge-table-body__cell select-cell" role="cell">
          ${this.#renderCheckbox({
            checked: selected,
            label: `Apply ${change.label}`,
            onChange: (evt: Event) => this.#setSelected([change], (evt.target as HTMLInputElement).checked)
          })}
        </td>
        <th scope="row" class="forge-table-cell forge-table-body__cell field-cell" role="rowheader">${change.label}</th>
        <td class="forge-table-cell forge-table-body__cell before-cell" role="cell">${this.#renderValue(change.before)}</td>
        <td class="forge-table-cell forge-table-body__cell after-cell" role="cell">${this.#renderValue(change.after)}</td>
      </tr>
    `;
  }

  // Each section is its own card with its own table, so a long form reads as a few short lists.
  #renderGroup({ section, changes }: FieldChangeGroup, index: number): TemplateResult {
    const headingId = `field-changes-section-${index}`;
    const groupName = section ?? 'Other fields';

    return html`
      <section class="forge-card change-group" aria-labelledby=${section ? headingId : nothing} aria-label=${section ? nothing : groupName}>
        ${when(section, () => html`<h3 id=${headingId} class="section-heading">${section}</h3>`)}
        <!-- Explicit roles keep the table semantics when the stacked layout changes its display. -->
        <table class="forge-table forge-table--layout-fixed changes-table" role="table">
          <colgroup>
            <col class="select-column" />
            <col class="field-column" />
            <col />
            <col />
          </colgroup>
          <thead role="rowgroup">
            <tr class="forge-table-row forge-table-head__row" role="row">
              <th scope="col" class="forge-table-cell forge-table-head__cell select-cell" role="columnheader">
                ${this.#renderGroupCheckbox(changes, `Apply all in ${groupName}`)}
              </th>
              <th scope="col" class="forge-table-cell forge-table-head__cell" role="columnheader">Field</th>
              <th scope="col" class="forge-table-cell forge-table-head__cell" role="columnheader">Current value</th>
              <th scope="col" class="forge-table-cell forge-table-head__cell" role="columnheader">Proposed value</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            ${changes.map(change => this.#renderChange(change))}
          </tbody>
        </table>
      </section>
    `;
  }

  get #intro(): TemplateResult {
    if (!this.#isReviewing) {
      return html`<p class="dialog-intro">${this.#summaryTitle}.</p>`;
    }

    return html`
      <p class="dialog-intro">Choose which changes to apply. Clear any you don't want.</p>
      <label class="select-all">
        ${this.#renderGroupCheckbox(this.changes, 'Select all')}
        <span aria-hidden="true">Select all</span>
      </label>
    `;
  }

  get #applyLabel(): string {
    const selected = this.#selectedCount;
    return selected === 0 ? 'Reject all changes' : `Apply ${plural(selected, 'change')}`;
  }

  get #footer(): TemplateResult | typeof nothing {
    if (!this.#isReviewing) {
      return nothing;
    }

    return html`
      <div class="forge-scaffold__footer">
        <div class="forge-toolbar forge-toolbar--inverted">
          <div class="forge-toolbar__end">
            <div class="actions">
              <button type="button" class="cancel-button forge-button forge-button--tonal" @click=${this.close}>Cancel</button>
              <button type="button" class="apply-button forge-button forge-button--filled" @click=${this.#handleApply}>${this.#applyLabel}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  get #dialog(): TemplateResult | typeof nothing {
    if (!this.#dialogRendered) {
      return nothing;
    }

    return html`
      <forge-ai-modal
        .open=${this.open}
        label=${this.#dialogHeading}
        @forge-ai-modal-open=${this.#stopPropagation}
        @forge-ai-modal-close=${this.#handleModalClose}>
        <div class="forge-scaffold changes-scaffold">
          <div class="forge-scaffold__header">
            <div class="forge-toolbar">
              <div class="forge-toolbar__start">
                <h2 class="dialog-title">${this.#dialogHeading}</h2>
              </div>
              <div class="forge-toolbar__end">
                <button type="button" class="close-button forge-icon-button forge-icon-button--medium" aria-label="Close dialog" @click=${this.close}>
                  ${this.#closeIcon}
                </button>
              </div>
            </div>
          </div>
          <div class="forge-scaffold__body">
            <div class="changes" role="region" tabindex="0" aria-label=${this.#dialogHeading}>
              ${this.#intro} ${this.#groups.map((group, index) => this.#renderGroup(group, index))}
            </div>
          </div>
          ${this.#footer}
        </div>
      </forge-ai-modal>
    `;
  }

  public override render(): TemplateResult {
    if (!this.changes.length) {
      return html`<p class="no-changes">No changes proposed.</p>`;
    }

    return html`${this.#summary}${this.#dialog}`;
  }
}
