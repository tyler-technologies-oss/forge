import { flexRender, type Cell } from '@tanstack/lit-table';
import type { DataTableFeatures } from '../table-features.js';
import { noChange, nothing, render } from 'lit';
import { AsyncDirective } from 'lit/async-directive.js';
import { directive } from 'lit/directive.js';
import { getCellSlotName, getTemplateSlotElement } from '../features/cell-slot.js';
import { applyColumnTemplateBindings, cloneColumnTemplate } from '../features/column-template.js';

class LightDomRenderDirective extends AsyncDirective {
  #host?: HTMLElement;
  #container?: Element;
  #clonedTemplate?: HTMLTemplateElement;

  public render(host: HTMLElement, cell: Cell<DataTableFeatures, any>, columnTemplate?: HTMLTemplateElement): typeof noChange {
    const slotName = getCellSlotName(cell.row.id, cell.column.id);

    const container = getTemplateSlotElement(host, cell.row.id, cell.column.id) ?? document.createElement('div');
    this.#host = host;
    this.#container = container;
    container.slot = slotName;
    container.setAttribute('data-custom-cell', '');

    if (columnTemplate) {
      this.#renderColumnTemplate(host, container, cell, columnTemplate);
      return noChange;
    }

    this.#clonedTemplate = undefined;
    const content = this.#getContent(cell);
    if (content === undefined) {
      container.remove();
      return noChange;
    }

    if (content === container.firstChild) {
      return noChange;
    }

    if (typeof content === 'string') {
      container.innerHTML = content;
    } else {
      container.replaceChildren(content);
    }

    if (!container.isConnected) {
      host.appendChild(container);
    }

    return noChange;
  }

  #renderColumnTemplate(host: HTMLElement, container: Element, cell: Cell<DataTableFeatures, any>, columnTemplate: HTMLTemplateElement): void {
    if (this.#clonedTemplate !== columnTemplate || !container.firstChild) {
      container.replaceChildren(cloneColumnTemplate(columnTemplate));
      this.#clonedTemplate = columnTemplate;
    }

    applyColumnTemplateBindings(container, { original: cell.row.original, value: cell.getValue(), rowId: cell.row.id, index: cell.row.index });

    if (!container.isConnected) {
      host.appendChild(container);
    }
  }

  #getContent(cell: Cell<DataTableFeatures, any>): string | Node | undefined {
    const { cell: cellDef } = cell.column.columnDef;
    const result = cellDef === undefined ? cell.renderValue() : flexRender(cellDef, cell.getContext());
    if (result === null || result === undefined || result === false || result === '' || result === nothing) {
      return undefined;
    }
    if (typeof result === 'string' || result instanceof Node) {
      return result;
    }
    if (typeof result === 'number' || typeof result === 'bigint' || typeof result === 'boolean') {
      return String(result);
    }

    const fragment = document.createDocumentFragment();
    render(result as Parameters<typeof render>[0], fragment);
    return fragment;
  }

  /**
   * The cell was removed from the table (its row or column is not rendered any more), so its light DOM content goes with it instead of piling up in the host. A
   * host that is disconnected keeps its content, because its cells come back with it.
   */
  // eslint-disable-next-line @tylertech-eslint/require-private-modifier -- Lit calls this hook of AsyncDirective by name
  protected override disconnected(): void {
    if (this.#host?.isConnected) {
      this.#container?.remove();
    }
  }
}

export const lightDomRender = directive(LightDomRenderDirective);
