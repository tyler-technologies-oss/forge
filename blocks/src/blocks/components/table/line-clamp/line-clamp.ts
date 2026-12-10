import { CellAlign, type IColumnConfiguration, type ITableComponent, type ITooltipComponent } from '@tylertech/forge';

interface IInventoryItem {
  item: string;
  description: string;
  material: string;
  price: number;
}

const DESCRIPTION_COLUMN_WIDTH = 360;

const table = document.getElementById('line-clamp-table') as ITableComponent;

/**
 * Adds a tooltip with the full text, but only when the clamp actually cut it off.
 * Waits a frame so the cell is in the DOM and laid out before measuring.
 */
const addTooltipWhenClamped = (text: HTMLElement, fullText: string): void => {
  requestAnimationFrame(() => {
    if (text.scrollHeight <= text.clientHeight) {
      return;
    }
    // Focusable, so keyboard users can open the tooltip too.
    text.tabIndex = 0;
    const tooltip = document.createElement('forge-tooltip') as ITooltipComponent;
    tooltip.anchorElement = text;
    tooltip.triggerType = ['hover', 'focus', 'longpress'];
    tooltip.textContent = fullText;
    text.after(tooltip);
  });
};

const columnConfigurations: IColumnConfiguration[] = [
  { property: 'item', header: 'Item' },
  {
    property: 'description',
    header: 'Description',
    width: DESCRIPTION_COLUMN_WIDTH,
    template: (_rowIndex, _div, { description }: IInventoryItem) => {
      // Clamping is visual only, so screen readers still read the full description.
      const text = document.createElement('div');
      text.className = 'line-clamp-2';
      text.textContent = description;
      addTooltipWhenClamped(text, description);
      return text;
    }
  },
  { property: 'material', header: 'Material' },
  { property: 'price', header: 'Price (gold)', align: CellAlign.Right }
];

const data: IInventoryItem[] = [
  {
    item: 'Longsword',
    description:
      'A double-edged blade forged from folded steel, balanced a hand’s width above the guard. Ships with a leather-wrapped grip, a brass pommel, and an oiled scabbard lined with wool to keep the edge from dulling in storage.',
    material: 'Steel',
    price: 45
  },
  {
    item: 'Chain mail',
    description: 'Riveted rings in a four-in-one weave, knee length with elbow sleeves.',
    material: 'Steel',
    price: 150
  },
  {
    item: 'Shield',
    description:
      'A round shield of laminated oak planks under a rawhide face, with an iron boss and rim. The inside is padded and fitted with an adjustable arm strap and a carrying strap for the march, and the face can be painted with a house crest on request.',
    material: 'Oak',
    price: 40
  },
  {
    item: 'Anvil',
    description:
      'A cast iron anvil with a hardened steel face, a horn for drawing curves, and both hardy and pritchel holes. Special order only: allow six weeks for casting, and arrange a cart, because it weighs a hundred and fifty pounds.',
    material: 'Cast iron',
    price: 500
  },
  {
    item: 'Horseshoes',
    description: 'A set of four, hand forged and punched for nails.',
    material: 'Iron',
    price: 2
  }
];

table.columnConfigurations = columnConfigurations;
table.data = data;
