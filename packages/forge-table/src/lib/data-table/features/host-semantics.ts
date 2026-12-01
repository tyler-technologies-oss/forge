import { toggleState } from '@tylertech/forge';
import type { DataTableElement } from '../data-table.js';

type CustomStateRule = readonly [property: string, state: string, isActive: (host: DataTableElement<any>) => boolean];

const CUSTOM_STATE_RULES: readonly CustomStateRule[] = [
  ['resizable', 'resizable', host => host.resizable],
  ['filterable', 'filterable', host => host.filterable],
  ['rowSelection', 'row-selection', host => host.rowSelection !== 'off'],
  ['cellSelection', 'cell-selection', host => host.cellSelection],
  ['hover', 'hover', host => host.hover],
  ['striped', 'striped', host => host.striped],
  ['bordered', 'bordered', host => host.bordered],
  ['compact', 'compact', host => host.compact],
  ['allowRowClick', 'allow-row-click', host => host.allowRowClick],
  ['stickyHeader', 'sticky-header', host => host.stickyHeader],
  ['stickyFooter', 'sticky-footer', host => host.stickyFooter],
  ['virtualized', 'virtualized', host => host.virtualized],
  ['busy', 'busy', host => host.busy]
];

/**
 * Keeps the host's custom states in sync with its properties.
 */
export class HostSemantics {
  readonly #host: DataTableElement<any>;
  readonly #internals: ElementInternals;

  constructor(host: DataTableElement<any>, internals: ElementInternals) {
    this.#host = host;
    this.#internals = internals;
  }

  public updateStates(changedProperties: ReadonlyMap<PropertyKey, unknown>): void {
    CUSTOM_STATE_RULES.forEach(([property, state, isActive]) => {
      if (changedProperties.has(property)) {
        toggleState(this.#internals, state, isActive(this.#host));
      }
    });
  }
}
