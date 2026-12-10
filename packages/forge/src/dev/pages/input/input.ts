import '$src/shared';
import '@tylertech/forge/input';
import '@tylertech/forge/button';
import '@tylertech/forge/calendar';
import '@tylertech/forge/color-picker';
import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconSearch } from '@tylertech/tyler-icons';
import './input.scss';

IconRegistry.define([tylIconSearch]);

const form = document.querySelector<HTMLFormElement>('#form');
const output = document.querySelector<HTMLPreElement>('#form-output');

form?.addEventListener('submit', event => {
  event.preventDefault();
  if (output) {
    output.textContent = JSON.stringify(Object.fromEntries(new FormData(form)), null, 2);
  }
});

document.querySelector<HTMLElement>('#custom-validity')?.addEventListener('change', event => {
  const input = event.target as HTMLInputElement & { setCustomValidity(message: string): void };
  input.setCustomValidity(input.value === 'taken' ? 'That username is already taken' : '');
});

const chipInputValues: Record<string, string[]> = {
  'prefilled-chips': ['Design', 'Engineering', 'Accessibility', 'Documentation', 'Research', 'Content strategy', 'Quality assurance'],
  'disabled-chips': ['Disabled', 'Chips'],
  'readonly-chips': ['Read only', 'Chips']
};
Object.entries(chipInputValues).forEach(([id, values]) => {
  const chipInput = document.querySelector<HTMLElement & { values: string[] }>(`#${id}`);
  if (chipInput) {
    chipInput.values = values;
  }
});

const domains = ['gmail.com', 'outlook.com', 'tylertech.com', 'yahoo.com'];
const asyncList = document.querySelector<HTMLElement & { optionsCallback?: (value: string) => Promise<Array<{ value: string; secondaryLabel?: string }>> }>(
  '#async-list'
);
if (asyncList) {
  asyncList.optionsCallback = async value => {
    await new Promise(resolve => setTimeout(resolve, 150));
    const [name] = value.split('@');
    return name ? domains.map(domain => ({ value: `${name}@${domain}`, secondaryLabel: 'Email address' })) : [];
  };
}
