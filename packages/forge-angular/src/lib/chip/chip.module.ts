import { NgModule } from '@angular/core';

import { SignalFormsErrorStateDirective } from '../core/forms/signal-forms-error-state.directive';
import { ChipValueAccessor } from './chip-value-accessor.directive';
import { ForgeChipProxyModule } from './chip-proxy.module';

@NgModule({
  imports: [SignalFormsErrorStateDirective],
  declarations: [ChipValueAccessor],
  exports: [ChipValueAccessor, SignalFormsErrorStateDirective, ForgeChipProxyModule]
})
export class ForgeChipModule {}
