import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconEmail } from '@tylertech/tyler-icons';

IconRegistry.define([tylIconEmail]);

const form = document.getElementById('contact-details-form') as HTMLFormElement | null;

form?.addEventListener('submit', evt => {
  evt.preventDefault();
});
