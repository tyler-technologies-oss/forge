import { NgModule } from '@angular/core';

import { SignalFormsErrorStateDirective } from '@tylertech/forge-angular/core';
import { SelectValueAccessor } from './select-value-accessor.directive';
import { ForgeSelectProxyModule } from './select-proxy.module';

@NgModule({
  imports: [SignalFormsErrorStateDirective],
  declarations: [SelectValueAccessor],
  exports: [SelectValueAccessor, SignalFormsErrorStateDirective, ForgeSelectProxyModule]
})
export class ForgeSelectModule {}
