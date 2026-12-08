import '$src/shared';
import '@tylertech/forge/input';
import '@tylertech/forge/button';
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
