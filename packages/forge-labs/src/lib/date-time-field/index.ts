import { defineCustomElement } from '@tylertech/forge-core';
import { defineDateTimePickerComponent } from '../date-time-picker/index.js';
import { defineIconComponent } from '@tylertech/forge/icon';
import { defineIconButtonComponent } from '@tylertech/forge/icon-button';
import { defineTextFieldComponent } from '@tylertech/forge/text-field';
import { DateTimeFieldComponent } from './date-time-field.js';

export * from './date-time-field.js';
export * from './date-time-field-constants.js';
export * from './date-time-field-component-delegate.js';

export function defineDateTimeFieldComponent(): void {
  defineTextFieldComponent();
  defineIconComponent();
  defineIconButtonComponent();
  defineDateTimePickerComponent();
  defineCustomElement(DateTimeFieldComponent);
}
