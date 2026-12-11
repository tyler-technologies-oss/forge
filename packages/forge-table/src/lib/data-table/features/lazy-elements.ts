import { trackLoad } from './lazy-load.js';

let datePicker: Promise<unknown> | undefined;

/**
 * Loads `forge-date-picker` the first time a table renders a date filter field, because most tables have none and the date picker is a large part of Forge.
 */
export function loadDatePicker(): void {
  datePicker ??= trackLoad(import('@tylertech/forge/date-picker'));
}
