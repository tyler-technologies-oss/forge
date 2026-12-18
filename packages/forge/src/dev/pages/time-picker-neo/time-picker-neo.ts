import '$src/shared';
import '@tylertech/forge/button';
import '@tylertech/forge/input';
import '@tylertech/forge/picker';
import './time-picker-neo.scss';
import type { SwitchComponent } from '@tylertech/forge/switch';
import type { TimePickerNeoComponent } from '@tylertech/forge/picker';

const pickers = document.querySelectorAll<TimePickerNeoComponent>('forge-time-picker-neo');
const basic = document.getElementById('basic') as TimePickerNeoComponent;
const basicValue = document.getElementById('basic-value') as HTMLElement;
const modal = document.getElementById('modal') as TimePickerNeoComponent;
const modalTrigger = document.getElementById('modal-trigger') as HTMLElement;

(document.getElementById('disabled-times') as TimePickerNeoComponent).disabledTimes = ['09:30', '10:00', new Date(2000, 0, 1, 11, 0)];
(document.getElementById('custom-times') as TimePickerNeoComponent).customTimes = ['08:15', '12:00', '13:45', '17:30:30'];

basic.addEventListener('change', () => (basicValue.textContent = basic.values.join(', ')));
modalTrigger.addEventListener('click', () => (modal.open = !modal.open));

const bindSwitch = (id: string, apply: (picker: TimePickerNeoComponent, checked: boolean) => void): void => {
  const toggle = document.getElementById(id) as SwitchComponent;
  toggle.addEventListener('change', () => pickers.forEach(picker => apply(picker, toggle.checked)));
};

bindSwitch('opt-multiple', (picker, checked) => (picker.multiple = checked));
bindSwitch('opt-now', (picker, checked) => (picker.now = checked));
bindSwitch('opt-disabled', (picker, checked) => (picker.disabled = checked));
