import '$src/shared';
import '@tylertech/forge/icon-button';
import '@tylertech/forge/deprecated/icon-button';
import '@tylertech/forge/label';
import { toggleAttribute } from '@tylertech/forge-core';
import { IconRegistry } from '@tylertech/forge/icon';
import type { IconButtonComponent } from '@tylertech/forge/icon-button';
import type { SelectInputComponent } from '@tylertech/forge/input/select-input';
import type { ISwitchComponent } from '@tylertech/forge/switch';
import { tylIconCheck, tylIconClose, tylIconFavorite, tylIconFileCopy, tylIconOpenInNew, tylIconSettings, tylIconNotifications } from '@tylertech/tyler-icons';
import '@tylertech/forge/icon-button/forge-icon-button.scss';
import './icon-button.scss';

IconRegistry.define([tylIconFavorite, tylIconCheck, tylIconClose, tylIconOpenInNew, tylIconSettings, tylIconFileCopy, tylIconNotifications]);

const allIconButtons = Array.from(document.querySelectorAll<IconButtonComponent>('.content forge-icon-button'));
allIconButtons.forEach(btn => btn.addEventListener('click', evt => console.log('click', evt)));

const disabledToggle = document.querySelector('#opt-disabled') as ISwitchComponent;
disabledToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  allIconButtons.forEach(btn => (btn.disabled = selected));
});

const denseToggle = document.querySelector('#opt-dense') as ISwitchComponent;
denseToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  allIconButtons.forEach(btn => (btn.dense = selected));
});

const popoverIconToggle = document.querySelector('#opt-popover-icon') as ISwitchComponent;
popoverIconToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  allIconButtons.forEach(btn => (btn.popoverIcon = selected));
});

const densitySelect = document.querySelector('#opt-density') as SelectInputComponent;
densitySelect.addEventListener('change', () => {
  const detail = densitySelect.value;
  allIconButtons.forEach(btn => (btn.density = detail as typeof btn.density));
});

const shapeSelect = document.querySelector('#opt-shape') as SelectInputComponent;
shapeSelect.addEventListener('change', () => {
  const detail = shapeSelect.value;
  allIconButtons.forEach(btn => (btn.shape = detail as typeof btn.shape));
});

const themeSelect = document.querySelector('#opt-theme') as SelectInputComponent;
themeSelect.addEventListener('change', () => {
  const detail = themeSelect.value;
  allIconButtons.forEach(btn => toggleAttribute(btn, !!detail, 'theme', detail));
});
