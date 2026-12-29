import '@tylertech/forge/calendar';
import '$src/shared';
import type { ISwitchComponent } from '@tylertech/forge/switch';
import type { ICalendarComponent } from '@tylertech/forge/calendar';
import type { SelectInputComponent } from '@tylertech/forge/input/select-input';

const calendar = document.querySelector('forge-calendar') as ICalendarComponent;

const showTodayToggle = document.querySelector('#calendar-today') as ISwitchComponent;
showTodayToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  calendar.showToday = selected;
});

const readonlyToggle = document.querySelector('#calendar-readonly') as ISwitchComponent;
readonlyToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  calendar.readonly = selected;
});

const modeSelect = document.querySelector('#calendar-mode') as SelectInputComponent;
modeSelect.addEventListener('change', () => {
  const detail = modeSelect.value;
  calendar.mode = detail as typeof calendar.mode;
});

const firstDaySelect = document.querySelector('#calendar-first-day') as SelectInputComponent;
firstDaySelect.addEventListener('change', () => {
  const detail = firstDaySelect.value;
  calendar.firstDayOfWeek = (detail ? Number(detail) : undefined) as typeof calendar.firstDayOfWeek;
});
