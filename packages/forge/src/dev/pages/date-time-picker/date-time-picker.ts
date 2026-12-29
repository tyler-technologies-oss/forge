import '$src/shared';
import '@tylertech/forge-labs/date-time-picker';
import '@tylertech/forge/button';
import '@tylertech/forge/label-value';
import type { IDateTimePickerChangeEventData, IDateTimePickerComponent } from '@tylertech/forge-labs/date-time-picker';
import type { SelectInputComponent } from '@tylertech/forge/input/select-input';
import type { ISwitchComponent } from '@tylertech/forge/switch';

const picker = document.getElementById('demo-date-time-picker') as IDateTimePickerComponent;
const sourceEl = document.getElementById('demo-source') as HTMLElement;
const completeEl = document.getElementById('demo-complete') as HTMLElement;
const valueEl = document.getElementById('demo-value') as HTMLElement;
const footerSummary = document.getElementById('demo-footer-summary') as HTMLElement;
const headerSlot = document.getElementById('demo-header') as HTMLElement;
const timeLabelSlot = document.getElementById('demo-time-label') as HTMLElement;

type DebugValue = Date | { toString(): string };

const toText = (value: DebugValue): string => (value instanceof Date ? value.toISOString() : String(value));

// Temporal values have no Date locale helpers, so normalize to a Date for display.
const toDate = (value: DebugValue): Date => (value instanceof Date ? value : new Date(String(value)));

function formatValueDebug(value: unknown): string {
  if (value == null) {
    return 'null';
  }
  if (typeof value === 'object' && 'from' in value && 'to' in value) {
    const r = value as { from: DebugValue; to: DebugValue };
    return JSON.stringify({ from: toText(r.from), to: toText(r.to) }, null, 2);
  }
  return toText(value as DebugValue);
}

function formatSummary(detail: IDateTimePickerChangeEventData): string {
  const d = detail.value;
  if (!detail.complete || d == null) {
    return '';
  }
  const time = (at: Date): string => at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (typeof d === 'object' && 'from' in d && 'to' in d) {
    const from = toDate(d.from as DebugValue);
    const to = toDate(d.to as DebugValue);
    return `Booked ${from.toLocaleDateString()} ${time(from)} – ${to.toLocaleDateString()} ${time(to)}.`;
  }
  const date = toDate(d as DebugValue);
  return `Your meeting is booked for ${date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} at ${time(date)}.`;
}

picker.addEventListener('forge-date-time-picker-change', evt => {
  const detail = (evt as CustomEvent<IDateTimePickerChangeEventData>).detail;
  console.log('[forge-date-time-picker-change]', detail);
  sourceEl.textContent = detail.source;
  completeEl.textContent = String(detail.complete);
  valueEl.textContent = formatValueDebug(detail.value);
  footerSummary.textContent = formatSummary(detail);
});

document.getElementById('demo-continue')?.addEventListener('click', () => {
  console.log('Continue clicked with value:', picker.value);
});

// === Option wiring ===

let footerEnabled = false;

function updateFooterVisibility(): void {
  picker.showFooter = footerEnabled;
}

const timeModeSelect = document.getElementById('opt-time-mode') as SelectInputComponent;
timeModeSelect.addEventListener('change', () => {
  picker.timeMode = timeModeSelect.value as 'slots' | 'range' | 'single';
  updateFooterVisibility();
});

const dateModeSelect = document.getElementById('opt-date-mode') as SelectInputComponent;
dateModeSelect.addEventListener('change', () => {
  picker.dateMode = dateModeSelect.value as 'single' | 'range';
});

const orientationSelect = document.getElementById('opt-orientation') as SelectInputComponent;
orientationSelect.addEventListener('change', () => {
  picker.orientation = orientationSelect.value as 'auto' | 'horizontal' | 'vertical';
});

const localeSelect = document.getElementById('opt-locale') as SelectInputComponent;
localeSelect.addEventListener('change', () => {
  picker.locale = localeSelect.value as string;
});

const stepSelect = document.getElementById('opt-step') as SelectInputComponent;
stepSelect.addEventListener('change', () => {
  picker.step = Number(stepSelect.value);
});

const use24hSwitch = document.getElementById('opt-24h') as ISwitchComponent;
use24hSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.use24HourTime = detail;
});

const secondsSwitch = document.getElementById('opt-seconds') as ISwitchComponent;
secondsSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.allowSeconds = detail;
});

const summarySwitch = document.getElementById('opt-summary') as ISwitchComponent;
summarySwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.summary = detail;
});

const headerSwitch = document.getElementById('opt-header') as ISwitchComponent;
headerSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  headerSlot.hidden = !detail;
});

const footerSwitch = document.getElementById('opt-footer') as ISwitchComponent;
footerSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  footerEnabled = detail;
  updateFooterVisibility();
});

const timeLabelSwitch = document.getElementById('opt-time-label') as ISwitchComponent;
timeLabelSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  timeLabelSlot.hidden = !detail;
});

const requiredSwitch = document.getElementById('opt-required') as ISwitchComponent;
requiredSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.required = detail;
});

const disabledSwitch = document.getElementById('opt-disabled') as ISwitchComponent;
disabledSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.disabled = detail;
});

const readonlySwitch = document.getElementById('opt-readonly') as ISwitchComponent;
readonlySwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.readonly = detail;
});

const noPresetsSwitch = document.getElementById('opt-no-presets') as ISwitchComponent;
noPresetsSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.noPresets = detail;
});

const hideHeaderSwitch = document.getElementById('opt-hide-header') as ISwitchComponent;
hideHeaderSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.hideHeader = detail;
});

const clearButtonSwitch = document.getElementById('opt-clear-button') as ISwitchComponent;
clearButtonSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.clearButton = detail;
});

const todayButtonSwitch = document.getElementById('opt-today-button') as ISwitchComponent;
todayButtonSwitch.addEventListener('forge-switch-change', ({ detail }) => {
  picker.todayButton = detail;
});
