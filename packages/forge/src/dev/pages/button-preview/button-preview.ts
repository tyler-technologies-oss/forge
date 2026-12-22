import '$src/shared';
import '@tylertech/forge/button';
import '@tylertech/forge/button-toggle';
import '@tylertech/forge/icon-button';
import '@tylertech/forge/split-button';
import '@tylertech/forge/floating-action-button';
import '@tylertech/forge/toolbar';
import '@tylertech/forge/switch';
import '@tylertech/forge/button/forge-button.scss';
import '@tylertech/forge/icon-button/forge-icon-button.scss';
import type { ISwitchComponent } from '@tylertech/forge/switch';
import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconAdd, tylIconArrowDropDown, tylIconFavorite } from '@tylertech/tyler-icons';
import './button-preview.scss';

IconRegistry.define([tylIconAdd, tylIconArrowDropDown, tylIconFavorite]);

const THEMES = ['primary', 'secondary', 'tertiary', 'success', 'error', 'warning', 'info'];
const ICON_BUTTON_THEMES = ['default', ...THEMES];
const BUTTON_VARIANTS = ['text', 'outlined', 'tonal', 'filled', 'raised', 'link'];
const ICON_BUTTON_VARIANTS = ['icon', 'outlined', 'tonal', 'filled', 'raised'];
const SPLIT_BUTTON_VARIANTS = ['text', 'outlined', 'tonal', 'filled', 'raised'];
const CSS_ONLY_VARIANTS = ['text', 'outlined', 'tonal', 'filled', 'raised', 'icon-outlined', 'icon-filled', 'icon-raised'];
const TOGGLE_STATES = ['off', 'on'];
const EMPHASIS: Record<string, string> = {
  text: 'ghost',
  outlined: 'tertiary',
  tonal: 'secondary',
  filled: 'primary',
  raised: 'primary',
  icon: 'ghost'
};
const HEART_SVG =
  '<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

const disabledSwitch = document.querySelector('#opt-disabled') as ISwitchComponent;

const heading = (text: string): string => `<span class="matrix__heading forge-typography--label2">${text}</span>`;

const columnHeading = (variant: string): string => {
  const emphasis = EMPHASIS[variant];
  return heading(`${variant}${emphasis ? ` (${emphasis})` : ''}`);
};

const renderMatrix = (id: string, columns: string[], cell: (theme: string, column: string) => string, rows = THEMES): void => {
  const matrix = document.querySelector(`#${id}`) as HTMLElement;
  matrix.style.setProperty('--matrix-columns', String(columns.length));
  const header = `<span></span>${columns.map(columnHeading).join('')}`;
  const body = rows.map(row => `${heading(row)}${columns.map(column => cell(row, column)).join('')}`).join('');
  matrix.innerHTML = header + body;
};

const SIZES = ['extra-small', 'small', 'medium', 'large', 'extra-large'];
const BUTTON_SIZE_ROWS = ['default', ...SIZES, 'dense', 'dense + large'];
const ICON_BUTTON_SIZE_ROWS = ['default', ...SIZES, 'density small', 'density medium', 'density small + large'];

const sizeAttributes = (row: string): string => {
  if (row === 'default') {
    return '';
  }
  if (row.startsWith('density ')) {
    const [density, , size] = row.replace('density ', '').split(' ');
    return `density="${density}"${size ? ` size="${size}"` : ''}`;
  }
  if (row.startsWith('dense')) {
    return `dense${row.includes('+') ? ` size="${row.split(' + ')[1]}"` : ''}`;
  }
  return `size="${row}"`;
};

renderMatrix(
  'button-size-matrix',
  BUTTON_VARIANTS,
  (row, variant) => `<forge-button variant="${variant}" ${sizeAttributes(row)}><forge-icon slot="start" name="add"></forge-icon>Button</forge-button>`,
  BUTTON_SIZE_ROWS
);

renderMatrix(
  'icon-button-size-matrix',
  ICON_BUTTON_VARIANTS,
  (row, variant) =>
    `<forge-icon-button theme="primary" variant="${variant}" ${sizeAttributes(row)} aria-label="Favorite"><forge-icon name="favorite"></forge-icon></forge-icon-button>`,
  ICON_BUTTON_SIZE_ROWS
);

renderMatrix('button-matrix', BUTTON_VARIANTS, (theme, variant) => `<forge-button theme="${theme}" variant="${variant}">Button</forge-button>`);

renderMatrix(
  'icon-button-matrix',
  ICON_BUTTON_VARIANTS,
  (theme, variant) =>
    `<forge-icon-button theme="${theme}" variant="${variant}" aria-label="Favorite"><forge-icon name="favorite"></forge-icon></forge-icon-button>`,
  ICON_BUTTON_THEMES
);

renderMatrix(
  'toggle-matrix',
  ICON_BUTTON_VARIANTS.flatMap(variant => TOGGLE_STATES.map(state => `${variant} ${state}`)),
  (theme, column) => {
    const [variant, state] = column.split(' ');
    return `<forge-icon-button toggle ${state === 'on' ? 'on' : ''} theme="${theme}" variant="${variant}" aria-label="Favorite"><forge-icon name="favorite"></forge-icon><forge-icon slot="on" name="favorite"></forge-icon></forge-icon-button>`;
  },
  ICON_BUTTON_THEMES
);

renderMatrix(
  'toggle-group-matrix',
  ['outlined', 'no-outline'],
  (theme, variant) =>
    `<forge-button-toggle-group theme="${theme}" ${variant === 'no-outline' ? 'no-outline' : ''} aria-label="Alignment">
      <forge-button-toggle value="start" selected>Start</forge-button-toggle>
      <forge-button-toggle value="end">End</forge-button-toggle>
    </forge-button-toggle-group>`
);

renderMatrix(
  'css-only-matrix',
  CSS_ONLY_VARIANTS,
  (_, variant) =>
    variant.startsWith('icon-')
      ? `<button class="forge-icon-button forge-icon-button--${variant.replace('icon-', '')}" aria-label="Favorite">${HEART_SVG}</button>`
      : `<button class="forge-button forge-button--${variant}">Button</button>`,
  ['default']
);

renderMatrix('other-matrix', [...SPLIT_BUTTON_VARIANTS, 'fab'], (theme, variant) =>
  variant === 'fab'
    ? `<forge-fab theme="${theme}" aria-label="Add"><forge-icon name="add"></forge-icon></forge-fab>`
    : `<forge-split-button theme="${theme}" variant="${variant}">
          <forge-button>Split</forge-button>
          <forge-button aria-label="More options"><forge-icon name="arrow_drop_down"></forge-icon></forge-button>
        </forge-split-button>`
);

disabledSwitch.addEventListener('forge-switch-change', () => {
  document.querySelectorAll('.button-preview :is(forge-button, forge-icon-button, forge-split-button, forge-fab, button)').forEach(element => {
    element.toggleAttribute('disabled', disabledSwitch.on);
  });
});
