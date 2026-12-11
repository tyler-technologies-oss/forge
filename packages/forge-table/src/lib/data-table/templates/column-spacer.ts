import { html, TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

/**
 * Stands in for a run of columns that a table which virtualizes its columns does not render, so the cells after it stay where they would be.
 *
 * It has the `colspan` of the columns it replaces and their width, because a row of a virtualized table is a flex row, which ignores `colspan`.
 */
export function renderColumnSpacer(span: number, width: number): TemplateResult {
  return html`<td
    class="column-spacer"
    part="column-spacer"
    aria-hidden="true"
    colspan=${ifDefined(span > 1 ? span : undefined)}
    style="width: ${width}px"></td>`;
}
