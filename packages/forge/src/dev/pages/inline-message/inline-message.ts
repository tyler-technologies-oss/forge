import '$src/shared';
import '@tylertech/forge/icon';
import { IconRegistry } from '@tylertech/forge/icon';
import '@tylertech/forge/inline-message';
import '@tylertech/forge/inline-message/forge-inline-message.scss';
import { INLINE_MESSAGE_CONSTANTS } from '@tylertech/forge/inline-message';
import type { SelectInputComponent } from '@tylertech/forge/input/select-input';
import { tylIconInfo } from '@tylertech/tyler-icons';

IconRegistry.define(tylIconInfo);

const themeSelect = document.getElementById('opt-theme') as SelectInputComponent;
themeSelect.addEventListener('change', () => {
  const detail = themeSelect.value;
  getAllInlineMessages().forEach(el => el.setAttribute('theme', detail));
});

const variantSelect = document.getElementById('opt-variant') as SelectInputComponent;
variantSelect.addEventListener('change', () => {
  const detail = variantSelect.value;
  getAllInlineMessages().forEach(el => el.setAttribute('variant', detail));
});

function getAllInlineMessages(): NodeListOf<HTMLElement> {
  return document.querySelectorAll(INLINE_MESSAGE_CONSTANTS.elementName);
}
