import '$src/shared';
import '@tylertech/forge/button';
import '@tylertech/forge/tooltip';
import './tooltip.scss';
import { ITooltipComponent } from '@tylertech/forge/tooltip';
import type { SelectInputComponent } from '@tylertech/forge/input/select-input';

const demoEl = document.querySelector('.tooltip-demo') as HTMLElement;
const delayInput = document.querySelector('#opt-delay') as HTMLInputElement;
delayInput.addEventListener('input', () => getAllTooltips().forEach(tt => (tt.delay = +(delayInput.value ?? 0))));

const placementSelect = document.querySelector('#opt-placement') as SelectInputComponent;
placementSelect.addEventListener('change', () => getAllTooltips().forEach(tt => (tt.placement = placementSelect.value as typeof tt.placement)));

const triggerTypeSelect = document.querySelector('#opt-trigger-type') as SelectInputComponent;
triggerTypeSelect.addEventListener('change', () => getAllTooltips().forEach(tt => (tt.triggerType = triggerTypeSelect.values as typeof tt.triggerType)));

function getAllTooltips(): ITooltipComponent[] {
  return Array.from(demoEl.querySelectorAll('forge-tooltip'));
}
