import { NgModule } from '@angular/core';

import { SignalFormsErrorStateDirective } from '../core/forms/signal-forms-error-state.directive';
import { SelectValueAccessor } from './select-value-accessor.directive';
import { ForgeSelectProxyModule } from './select-proxy.module';

@NgModule({
  imports: [SignalFormsErrorStateDirective],
  declarations: [SelectValueAccessor],
  exports: [SelectValueAccessor, SignalFormsErrorStateDirective, ForgeSelectProxyModule]
})
export class ForgeSelectModule {}
