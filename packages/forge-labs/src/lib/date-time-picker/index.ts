import { defineCustomElement } from '@tylertech/forge-core';
import { defineBottomSheetComponent } from '@tylertech/forge/bottom-sheet';
import { defineButtonComponent } from '@tylertech/forge/button';
import { defineCalendarComponent } from '@tylertech/forge/calendar';
import { defineIconComponent } from '@tylertech/forge/icon';
import { defineIconButtonComponent } from '@tylertech/forge/icon-button';
import { definePopoverComponent } from '@tylertech/forge/popover';
import { defineTextFieldComponent } from '@tylertech/forge/text-field';
import { defineTimePickerComponent } from '@tylertech/forge/time-picker';
import { DateTimePickerComponent } from './date-time-picker.js';

export * from './date-time-picker.js';
export * from './date-time-picker-constants.js';
export * from './date-time-picker-utils.js';
export * from './temporal-loader.js';

export function defineDateTimePickerComponent(): void {
  defineBottomSheetComponent();
  defineButtonComponent();
  defineCalendarComponent();
  defineIconComponent();
  defineIconButtonComponent();
  definePopoverComponent();
  defineTimePickerComponent();
  defineTextFieldComponent();
  defineCustomElement(DateTimePickerComponent);
}
