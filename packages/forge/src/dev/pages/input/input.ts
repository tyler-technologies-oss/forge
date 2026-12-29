import '$src/shared';
import '@tylertech/forge/input';
import '@tylertech/forge/button';
import '@tylertech/forge/calendar';
import '@tylertech/forge/color-picker';
import '@tylertech/forge/picker/time-picker-neo';
import './input.scss';

type OptionValue = string | boolean;
type Transform = (value: OptionValue) => unknown;
type InputElement = HTMLElement & Record<string, unknown>;

const INPUT_TAGS = [
  'forge-text-input',
  'forge-number-input',
  'forge-file-input',
  'forge-chip-input',
  'forge-color-input',
  'forge-date-input',
  'forge-time-input',
  'forge-datetime-input',
  'forge-select-input',
  'forge-password-input',
  'forge-search-input',
  'forge-otp-input',
  'forge-textarea'
];
const RANGE_INPUT_TAGS = ['forge-number-range-input', 'forge-date-range-input', 'forge-time-range-input', 'forge-datetime-range-input'];
const ALL_INPUT_TAGS = [...INPUT_TAGS, ...RANGE_INPUT_TAGS];

const initialValues = new WeakMap<Element, Map<string, unknown>>();

const asText: Transform = value => (value as string) || undefined;
const asNumber: Transform = value => (value === '' ? undefined : Number(value));
const asStep: Transform = value => {
  if (value === 'any') {
    return value;
  }
  return value === '' || Number.isNaN(Number(value)) ? undefined : Number(value);
};

const setProperty = (element: Element, property: string, value: unknown): void => {
  const initial = initialValues.get(element) ?? new Map<string, unknown>();
  initialValues.set(element, initial);
  if (!initial.has(property)) {
    initial.set(property, (element as InputElement)[property]);
  }
  (element as InputElement)[property] = value === undefined ? initial.get(property) : value;
};

const onOptionChange = (id: string, listener: (value: OptionValue) => void): void => {
  const control = document.getElementById(id);
  if (!control) {
    return;
  }
  switch (control.tagName) {
    case 'FORGE-SWITCH':
      control.addEventListener('forge-switch-change', event => listener((event as CustomEvent<boolean>).detail));
      break;
    default:
      control.addEventListener('input', event => listener((event.target as HTMLInputElement).value));
  }
};

const bindOption = (id: string, selector: string, property: string, transform: Transform = value => value): void => {
  onOptionChange(id, value => {
    const result = transform(value);
    document.querySelectorAll(selector).forEach(element => setProperty(element, property, result));
  });
};

const bindDatetimeOptions = (prefix: string, selector: string): void => {
  bindOption(`opt-${prefix}-format`, selector, 'format', asText);
  bindOption(`opt-${prefix}-min`, selector, 'min', asText);
  bindOption(`opt-${prefix}-max`, selector, 'max', asText);
  bindOption(`opt-${prefix}-step`, selector, 'step', asNumber);
};

// Inputs slotted into a range input receive these from the range input, so only the range input itself is set.
const standaloneInputs = `#demo-content :is(${ALL_INPUT_TAGS.map(tag => `${tag}:not([slot])`).join(', ')})`;
console.log(standaloneInputs);
bindOption('opt-size', standaloneInputs, 'size');
bindOption('opt-emphasis', standaloneInputs, 'emphasis');
bindOption('opt-label-position', standaloneInputs, 'labelPosition');
bindOption('opt-strong', standaloneInputs, 'strong');
bindOption('opt-required', standaloneInputs, 'required');
bindOption('opt-no-required-mark', standaloneInputs, 'noRequiredMark');
bindOption('opt-warning', standaloneInputs, 'warning');
bindOption('opt-ai', standaloneInputs, 'ai');
bindOption('opt-clear', INPUT_TAGS.join(', '), 'clear');
bindOption('opt-autocapitalize', 'forge-text-input, forge-search-input, forge-textarea', 'autocapitalize');
bindOption('opt-min-length', 'forge-text-input, forge-password-input, forge-search-input, forge-textarea', 'minLength', asNumber);
bindOption('opt-max-length', 'forge-text-input, forge-password-input, forge-search-input, forge-textarea', 'maxLength', asNumber);
bindOption('opt-pattern', 'forge-text-input, forge-password-input, forge-search-input', 'pattern', asText);

const textInputs = '#text-inputs forge-text-input';
bindOption('opt-text-type', textInputs, 'type');

const MASK_PRESETS: Record<string, string> = {
  phone: '(000) 000-0000',
  'credit-card': '0000 0000 0000 0000',
  ssn: '000-00-0000',
  zip: '00000[-0000]'
};
const maskState = { preset: 'none', pattern: 'aaa-000', lazy: true, placeholderChar: '_', overwrite: false, eager: false };

const applyTextMask = (): void => {
  const pattern = maskState.preset === 'custom' ? maskState.pattern : MASK_PRESETS[maskState.preset];
  const mask = pattern
    ? {
        mask: pattern,
        lazy: maskState.lazy,
        overwrite: maskState.overwrite,
        eager: maskState.eager,
        ...(maskState.placeholderChar && { placeholderChar: maskState.placeholderChar })
      }
    : undefined;
  document.querySelectorAll(textInputs).forEach(element => setProperty(element, 'mask', mask));
};

const bindMaskOption = <K extends keyof typeof maskState>(id: string, key: K): void => {
  onOptionChange(id, value => {
    (maskState[key] as OptionValue) = value;
    applyTextMask();
  });
};

bindMaskOption('opt-text-mask', 'preset');
bindMaskOption('opt-text-mask-pattern', 'pattern');
bindMaskOption('opt-text-mask-lazy', 'lazy');
bindMaskOption('opt-text-mask-placeholder-char', 'placeholderChar');
bindMaskOption('opt-text-mask-overwrite', 'overwrite');
bindMaskOption('opt-text-mask-eager', 'eager');

const numberInputs = '#number-inputs forge-number-input';
bindOption('opt-number-no-spinner', numberInputs, 'noSpinner');
bindOption('opt-number-min', numberInputs, 'min', asNumber);
bindOption('opt-number-max', numberInputs, 'max', asNumber);
bindOption('opt-number-step', numberInputs, 'step', asNumber);
bindOption('opt-number-constrain', numberInputs, 'constrain');
bindOption('opt-number-fractional-digits', numberInputs, 'fractionalDigits', asNumber);
bindOption('opt-number-thousands-separator', numberInputs, 'thousandsSeparator', asText);
bindOption('opt-number-radix', numberInputs, 'radix', asText);
bindOption('opt-number-pad-zeros', numberInputs, 'padZeros');
bindOption('opt-number-trim-zeros', numberInputs, 'trimZeros');
bindOption('opt-number-autofix', numberInputs, 'autofix');

const passwordInputs = '#password-inputs forge-password-input';
bindOption('opt-password-show', passwordInputs, 'showPassword');
bindOption('opt-password-no-toggle', passwordInputs, 'noToggle');

const searchInputs = '#search-inputs forge-search-input';
bindOption('opt-search-incremental', searchInputs, 'incremental');
bindOption('opt-search-throttle', searchInputs, 'throttle', asNumber);
document.querySelectorAll<HTMLElement & { value: string }>(searchInputs).forEach(input => {
  input.addEventListener('search', () => console.log('search', input.getAttribute('label'), input.value));
});

const otpInputs = '#otp-inputs forge-otp-input';
bindOption('opt-otp-length', otpInputs, 'length', asNumber);
bindOption('opt-otp-type', otpInputs, 'type');

const textareas = '#textarea-inputs forge-textarea';
bindOption('opt-textarea-rows', textareas, 'rows', asNumber);
bindOption('opt-textarea-resize', textareas, 'resize');
bindOption('opt-textarea-autocorrect', textareas, 'autocorrect');
bindOption('opt-textarea-spellcheck', textareas, 'spellcheck');

const fileInputs = '#file-inputs forge-file-input';
bindOption('opt-file-accept', fileInputs, 'accept', asText);
bindOption('opt-file-capture', fileInputs, 'capture', asText);
bindOption('opt-file-multiple', fileInputs, 'multiple');
bindOption('opt-file-webkitdirectory', fileInputs, 'webkitdirectory');

const colorInputs = '#color-inputs forge-color-input';
bindOption('opt-color-format', colorInputs, 'format');
bindOption('opt-color-alpha', colorInputs, 'alpha');

bindDatetimeOptions('date', '#date-inputs forge-date-input');
bindDatetimeOptions('time', '#time-inputs forge-time-input');
bindDatetimeOptions('datetime', '#datetime-inputs forge-datetime-input');

const bindPicker = (id: string, selector: string, createPicker: () => HTMLElement): void => {
  const setPicker = (value: OptionValue): void => {
    document.querySelectorAll(selector).forEach(input => {
      input.querySelector(':scope > [slot="picker"]')?.remove();
      if (value) {
        const picker = createPicker();
        picker.slot = 'picker';
        input.append(picker);
      }
    });
  };
  setPicker(true);
  onOptionChange(id, setPicker);
};

const createPlaceholder = (text: string) => (): HTMLElement => {
  const placeholder = document.createElement('div');
  placeholder.className = 'time-picker-placeholder';
  placeholder.textContent = text;
  return placeholder;
};

bindPicker('opt-date-picker', '#date-inputs forge-date-input', () => document.createElement('forge-calendar'));
bindPicker('opt-time-picker', '#time-inputs forge-time-input', () => document.createElement('forge-time-picker-neo'));
bindPicker('opt-datetime-picker', '#datetime-inputs forge-datetime-input', createPlaceholder('Datetime picker'));

const selectInputs = '#select-inputs forge-select-input';
bindOption('opt-select-multiple', selectInputs, 'multiple');
bindOption('opt-select-min', selectInputs, 'min', asNumber);
bindOption('opt-select-max', selectInputs, 'max', asNumber);

const datalists = '#datalist-inputs forge-datalist';
bindOption('opt-datalist-exclusive', datalists, 'exclusive');
bindOption('opt-datalist-non-narrowing', datalists, 'nonNarrowing');
bindOption('opt-datalist-multiple', datalists, 'multiple');
bindOption('opt-datalist-min', datalists, 'min', asNumber);
bindOption('opt-datalist-max', datalists, 'max', asNumber);

const numberRangeInputs = '#range-inputs forge-number-range-input';
bindOption('opt-number-range-orientation', numberRangeInputs, 'orientation');
bindOption('opt-number-range-min', numberRangeInputs, 'min', asNumber);
bindOption('opt-number-range-max', numberRangeInputs, 'max', asNumber);
bindOption('opt-number-range-step', numberRangeInputs, 'step', asStep);
bindOption('opt-number-range-no-spinner', numberRangeInputs, 'noSpinner');

const dateRangeInputs = '#range-inputs forge-date-range-input';
bindOption('opt-date-range-orientation', dateRangeInputs, 'orientation');
bindOption('opt-date-range-format', dateRangeInputs, 'format', asText);

const timeRangeInputs = '#range-inputs forge-time-range-input';
bindOption('opt-time-range-orientation', timeRangeInputs, 'orientation');
bindOption('opt-time-range-format', timeRangeInputs, 'format', asText);

const datetimeRangeInputs = '#range-inputs forge-datetime-range-input';
bindOption('opt-datetime-range-orientation', datetimeRangeInputs, 'orientation');
bindOption('opt-datetime-range-format', datetimeRangeInputs, 'format', asText);

const chipInputs = document.querySelectorAll<any>('forge-chip-input');
chipInputs.forEach(chipInput => {
  chipInput.values = ['Lorem', 'Ipsum'];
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

const invalidInput = document.querySelector<
  HTMLElement & { updateComplete: Promise<boolean>; setCustomValidity(message: string): void; checkValidity(): boolean }
>('#invalid-input');
if (invalidInput) {
  customElements.whenDefined('forge-text-input').then(async () => {
    await invalidInput.updateComplete;
    invalidInput.setCustomValidity('Error message');
    invalidInput.checkValidity();
  });
}
