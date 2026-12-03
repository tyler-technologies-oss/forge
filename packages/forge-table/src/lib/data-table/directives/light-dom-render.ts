import type { Cell } from '@tanstack/lit-table';
import type { DataTableFeatures } from '../table-features.js';
import { noChange } from 'lit';
import { AsyncDirective } from 'lit/async-directive.js';
import { directive } from 'lit/directive.js';
import { getCellSlotName, getTemplateSlotElement } from '../features/cell-slot.js';

class LightDomRenderDirective extends AsyncDirective {
  #host?: HTMLElement;
  #container?: Element;

  public render(host: HTMLElement, cell: Cell<DataTableFeatures, any>): typeof noChange {
    const slotName = getCellSlotName(cell.row.id, cell.column.id);

    const container = getTemplateSlotElement(host, cell.row.id, cell.column.id) ?? document.createElement('div');
    this.#host = host;
    this.#container = container;
    container.slot = slotName;
    container.setAttribute('data-custom-cell', '');

    const comp = cell.column.columnDef.cell;
    let template;
    if (typeof comp === 'function') {
      template = comp(cell.getContext());
    } else {
      template = cell.renderValue();
    }

    if (!template) {
      container.remove();
      return noChange;
    }

    if (template === container.firstChild) {
      return noChange;
    }

    if (template instanceof HTMLElement) {
      if (container.childNodes.length) {
        container.childNodes.forEach(node => node.remove());
      }
      container.appendChild(template);
    } else {
      container.innerHTML = template;
    }

    if (!container.isConnected) {
      host.appendChild(container);
    }

    return noChange;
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
