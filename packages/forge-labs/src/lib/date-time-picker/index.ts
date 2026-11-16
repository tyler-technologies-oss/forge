import { defineCustomElement } from '@tylertech/forge-core';
import {
  defineBottomSheetComponent,
  defineButtonComponent,
  defineCalendarComponent,
  definePopoverComponent,
  defineTextFieldComponent,
  defineTimePickerComponent
} from '@tylertech/forge';
import { DateTimePickerComponent } from './date-time-picker.js';

export * from './date-time-picker.js';
export * from './date-time-picker-constants.js';
export * from './date-time-picker-utils.js';
export * from './temporal-loader.js';

export function defineDateTimePickerComponent(): void {
  defineBottomSheetComponent();
  defineButtonComponent();
  defineCalendarComponent();
  definePopoverComponent();
  defineTimePickerComponent();
  defineTextFieldComponent();
  defineCustomElement(DateTimePickerComponent);
}
