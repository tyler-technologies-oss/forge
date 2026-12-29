import '$src/shared';
import '@tylertech/forge/stack';
import type { SelectInputComponent } from '@tylertech/forge/input/select-input';
import type { IStackComponent } from '@tylertech/forge/stack';
import type { ISwitchComponent } from '@tylertech/forge/switch';
import './stack.scss';

const inlineToggle = document.querySelector('#inline-switch') as ISwitchComponent;
const wrapToggle = document.querySelector('#wrap-switch') as ISwitchComponent;
const stretchToggle = document.querySelector('#stretch-switch') as ISwitchComponent;
const gapInput = document.querySelector('#gap-input') as HTMLInputElement;
const stackContainer = document.querySelector('#main-demo') as IStackComponent;

inlineToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  stackContainer.inline = selected;
  wrapToggle.disabled = !selected;

  if (!selected) {
    wrapToggle.selected = false;
  }
});

wrapToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  stackContainer.wrap = selected;
});

stretchToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  stackContainer.stretch = selected;
});

const alignSelect = document.getElementById('align-select') as SelectInputComponent;
alignSelect.addEventListener('change', () => {
  stackContainer.alignment = alignSelect.value as typeof stackContainer.alignment;
});

const justifySelect = document.getElementById('justify-select') as SelectInputComponent;
justifySelect.addEventListener('change', () => {
  stackContainer.justify = justifySelect.value as typeof stackContainer.justify;
});

gapInput.addEventListener('input', () => {
  stackContainer.gap = gapInput.value;
});
