import '$src/shared';
import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconAdd, tylIconDelete, tylIconFavorite, tylIconOpenInNew } from '@tylertech/tyler-icons';
import '@tylertech/forge/floating-action-button';
import '@tylertech/forge/floating-action-button/forge-floating-action-button.scss';
import type { SelectInputComponent } from '@tylertech/forge/input/select-input';
import type { ISwitchComponent } from '@tylertech/forge/switch';
import type { FloatingActionButtonComponent } from '@tylertech/forge/floating-action-button';
import { toggleAttribute } from '@tylertech/forge-core';
import './fab.scss';

IconRegistry.define([tylIconFavorite, tylIconAdd, tylIconDelete, tylIconOpenInNew]);

const allFABs = Array.from(document.querySelectorAll<FloatingActionButtonComponent>('.content forge-fab'));
allFABs.forEach(btn => btn.addEventListener('click', evt => console.log('click', evt)));

const disabledToggle = document.querySelector('#opt-disabled') as ISwitchComponent;
disabledToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  allFABs.forEach(btn => (btn.disabled = selected));
});

const denseToggle = document.querySelector('#opt-dense') as ISwitchComponent;
denseToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  allFABs.forEach(btn => (btn.dense = selected));
});

const densitySelect = document.querySelector('#opt-density') as SelectInputComponent;
densitySelect.addEventListener('change', () => {
  const detail = densitySelect.value;
  allFABs.forEach(btn => (btn.density = detail as typeof btn.density));
});

const elevationSelect = document.querySelector('#opt-elevation') as SelectInputComponent;
elevationSelect.addEventListener('change', () => {
  const detail = elevationSelect.value;
  allFABs.forEach(btn => (btn.elevation = detail as typeof btn.elevation));
});

const themeSelect = document.querySelector('#opt-theme') as SelectInputComponent;
themeSelect.addEventListener('change', () => {
  const detail = themeSelect.value;
  allFABs.forEach(btn => toggleAttribute(btn, !!detail, 'theme', detail));
});
