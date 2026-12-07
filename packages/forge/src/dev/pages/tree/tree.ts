import '$src/shared';
import { IconRegistry } from '@tylertech/forge/icon';
import { ISwitchComponent } from '@tylertech/forge/switch';
import '@tylertech/forge/tree/tree';
import '@tylertech/forge/tree/tree-item';
import type { TreeMode } from '@tylertech/forge/tree/tree';
import { tylIconBird, tylIconTree, tylIconWater, tylIconAddBox, tylIconGrass, tylIconIndeterminateCheckBox } from '@tylertech/tyler-icons';
import './tree.scss';

IconRegistry.define([tylIconAddBox, tylIconBird, tylIconGrass, tylIconIndeterminateCheckBox, tylIconTree, tylIconWater]);

const trees = document.querySelectorAll('forge-tree');
const modeSelect = document.getElementById('opt-mode') as HTMLSelectElement;
const selectionFollowsFocusSwitch = document.getElementById('opt-selection-follows-focus') as ISwitchComponent;
const accordionSwitch = document.getElementById('opt-accordion') as ISwitchComponent;
const denseSwitch = document.getElementById('opt-dense') as ISwitchComponent;
const indentLinesSwitch = document.getElementById('opt-indent-lines') as ISwitchComponent;
const preventSelectionSwitch = document.getElementById('opt-prevent-selection') as ISwitchComponent;
const disabledSwitch = document.getElementById('opt-disabled') as ISwitchComponent;
const openDisabledSwitch = document.getElementById('opt-open-disabled') as ISwitchComponent;
const reorderableSwitch = document.getElementById('opt-reorderable') as ISwitchComponent;
const valueButton = document.getElementById('btn-value') as HTMLButtonElement;

const preventSelectionListener: EventListener = (evt: CustomEvent) => evt.preventDefault();

window.addEventListener('forge-tree-item-select', console.log);
window.addEventListener('forge-tree-select-all', console.log);
window.addEventListener('forge-tree-item-open', console.log);
window.addEventListener('forge-tree-item-close', console.log);

modeSelect.addEventListener('change', () => {
  trees.forEach(tree => {
    tree.mode = modeSelect.value as TreeMode;
  });
});

selectionFollowsFocusSwitch.addEventListener('change', () => {
  trees.forEach(tree => {
    tree.selectionFollowsFocus = selectionFollowsFocusSwitch.on;
  });
});

accordionSwitch.addEventListener('change', () => {
  trees.forEach(tree => {
    tree.accordion = accordionSwitch.on;
  });
});

denseSwitch.addEventListener('change', () => {
  trees.forEach(tree => {
    tree.dense = denseSwitch.on;
  });
});

indentLinesSwitch.addEventListener('change', () => {
  trees.forEach(tree => {
    tree.indentLines = indentLinesSwitch.on;
  });
});

preventSelectionSwitch.addEventListener('change', () => {
  trees.forEach(tree => {
    if (preventSelectionSwitch.on) {
      tree.addEventListener('forge-tree-item-select', preventSelectionListener);
    } else {
      tree.removeEventListener('forge-tree-item-select', preventSelectionListener);
    }
  });
});

disabledSwitch.addEventListener('change', () => {
  trees.forEach(tree => {
    tree.disabled = disabledSwitch.on;
  });
});

openDisabledSwitch.addEventListener('change', () => {
  const items = document.querySelectorAll('forge-tree-item');
  items.forEach(item => {
    item.openDisabled = openDisabledSwitch.on;
  });
});

reorderableSwitch.addEventListener('change', () => {
  trees.forEach(tree => {
    tree.reorderable = reorderableSwitch.on;
  });
});

valueButton.addEventListener('click', () => {
  trees.forEach(tree => {
    console.log(tree.value);
  });
});
