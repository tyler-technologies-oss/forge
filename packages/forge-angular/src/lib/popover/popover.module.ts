import { NgModule } from '@angular/core';

import { PopoverDirective } from './popover.directive';
import { ForgePopoverProxyModule } from './popover-proxy.module';

/**
 * Declares the deprecated `[forgePopover]` directive. Import `ForgePopoverProxyModule` for the `<forge-popover>` element instead.
 *
 * @deprecated Will be removed in 4.x. `PopoverDirective` appends a generated `<forge-popover>` to `document.body` (or the nearest popover host), which places its content
 * at the end of the DOM so keyboard users cannot tab to it after the trigger (WCAG 2.4.3 Focus Order). Place a declarative `<forge-popover>` directly after
 * its trigger instead:
 *
 * ```html
 * <forge-button id="popover-trigger">Show</forge-button>
 * <forge-popover anchor="popover-trigger" placement="bottom">…</forge-popover>
 * ```
 */
@NgModule({
  declarations: [PopoverDirective],
  exports: [PopoverDirective, ForgePopoverProxyModule]
})
export class ForgePopoverModule {}
