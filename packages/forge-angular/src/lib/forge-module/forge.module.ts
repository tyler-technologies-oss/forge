import { NgModule } from '@angular/core';

import { ForgeAccordionModule } from '@tylertech/forge-angular/accordion';
import { ForgeAppBarModule } from '@tylertech/forge-angular/app-bar';
import { ForgeAppBarHelpButtonModule } from '@tylertech/forge-angular/app-bar-help-button';
import { ForgeAppBarMenuButtonModule } from '@tylertech/forge-angular/app-bar-menu-button';
import { ForgeAppBarNotificationButtonModule } from '@tylertech/forge-angular/app-bar-notification-button';
import { ForgeAppBarProfileButtonModule } from '@tylertech/forge-angular/app-bar-profile-button';
import { ForgeAppBarSearchModule } from '@tylertech/forge-angular/app-bar-search';
import { ForgeAppLauncherModule } from '@tylertech/forge-angular/app-launcher';
import { ForgeAppLauncherLinkModule } from '@tylertech/forge-angular/app-launcher-link';
import { ForgeAppLayoutModule } from '@tylertech/forge-angular/app-layout';
import { ForgeAutocompleteModule } from '@tylertech/forge-angular/autocomplete';
import { ForgeAvatarModule } from '@tylertech/forge-angular/avatar';
import { ForgeBackdropModule } from '@tylertech/forge-angular/backdrop';
import { ForgeBadgeModule } from '@tylertech/forge-angular/badge';
import { ForgeBannerModule } from '@tylertech/forge-angular/banner';
import { ForgeBottomSheetModule } from '@tylertech/forge-angular/bottom-sheet';
import { ForgeBusyIndicatorModule } from '@tylertech/forge-angular/busy-indicator';
import { ForgeButtonModule } from '@tylertech/forge-angular/button';
import { ForgeButtonAreaModule } from '@tylertech/forge-angular/button-area';
import { ForgeButtonToggleModule } from '@tylertech/forge-angular/button-toggle';
import { ForgeButtonToggleGroupModule } from '@tylertech/forge-angular/button-toggle-group';
import { ForgeCalendarModule } from '@tylertech/forge-angular/calendar';
import { ForgeCardModule } from '@tylertech/forge-angular/card';
import { ForgeCheckboxModule } from '@tylertech/forge-angular/checkbox';
import { ForgeChipModule } from '@tylertech/forge-angular/chip';
import { ForgeChipFieldModule } from '@tylertech/forge-angular/chip-field';
import { ForgeChipSetModule } from '@tylertech/forge-angular/chip-set';
import { ForgeCircularProgressModule } from '@tylertech/forge-angular/circular-progress';
import { ForgeColorPickerModule } from '@tylertech/forge-angular/color-picker';
import { ForgeConfirmationDialogModule } from '@tylertech/forge-angular/confirmation-dialog';
import { ForgeContentScaffoldModule } from '@tylertech/forge-angular/content-scaffold';
import { ForgeCountCardModule } from '@tylertech/forge-angular/count-card';
import { ForgeDatePickerModule } from '@tylertech/forge-angular/date-picker';
import { ForgeDateRangePickerModule } from '@tylertech/forge-angular/date-range-picker';
import { ForgeDeprecatedButtonModule } from '@tylertech/forge-angular/deprecated-button';
import { ForgeDeprecatedIconButtonModule } from '@tylertech/forge-angular/deprecated-icon-button';
import { ForgeDialogModule } from '@tylertech/forge-angular/dialog';
import { ForgeDividerModule } from '@tylertech/forge-angular/divider';
import { ForgeDrawerModule } from '@tylertech/forge-angular/drawer';
import { ForgeExpansionPanelModule } from '@tylertech/forge-angular/expansion-panel';
import { ForgeFloatingActionButtonModule } from '@tylertech/forge-angular/fab';
import { ForgeFieldModule } from '@tylertech/forge-angular/field';
import { ForgeFilePickerModule } from '@tylertech/forge-angular/file-picker';
import { ForgeFocusIndicatorModule } from '@tylertech/forge-angular/focus-indicator';
import { ForgeFooterModule } from '@tylertech/forge-angular/footer';
import { ForgeFooterItemModule } from '@tylertech/forge-angular/footer-item';
import { ForgeIconModule } from '@tylertech/forge-angular/icon';
import { ForgeIconButtonModule } from '@tylertech/forge-angular/icon-button';
import { ForgeInlineMessageModule } from '@tylertech/forge-angular/inline-message';
import { ForgeKbdModule } from '@tylertech/forge-angular/kbd';
import { ForgeKeyModule } from '@tylertech/forge-angular/key';
import { ForgeKeyboardShortcutModule } from '@tylertech/forge-angular/keyboard-shortcut';
import { ForgeLabelModule } from '@tylertech/forge-angular/label';
import { ForgeLabelValueModule } from '@tylertech/forge-angular/label-value';
import { ForgeLandingPageLayoutModule } from '@tylertech/forge-angular/landing-page-layout';
import { ForgeLinearProgressModule } from '@tylertech/forge-angular/linear-progress';
import { ForgeListModule } from '@tylertech/forge-angular/list';
import { ForgeListItemModule } from '@tylertech/forge-angular/list-item';
import { ForgeMenuModule } from '@tylertech/forge-angular/menu';
import { ForgeMeterGroupModule } from '@tylertech/forge-angular/meter-group';
import { ForgeMiniDrawerModule } from '@tylertech/forge-angular/mini-drawer';
import { ForgeModalDrawerModule } from '@tylertech/forge-angular/modal-drawer';
import { ForgeMultiSelectHeaderModule } from '@tylertech/forge-angular/multi-select-header';
import { ForgeOpenIconModule } from '@tylertech/forge-angular/open-icon';
import { ForgeOptionModule } from '@tylertech/forge-angular/option';
import { ForgeOptionGroupModule } from '@tylertech/forge-angular/option-group';
import { ForgeOverlayModule } from '@tylertech/forge-angular/overlay';
import { ForgePageStateModule } from '@tylertech/forge-angular/page-state';
import { ForgePaginatorModule } from '@tylertech/forge-angular/paginator';
import { ForgePopoverModule } from '@tylertech/forge-angular/popover';
import { ForgeProfileCardModule } from '@tylertech/forge-angular/profile-card';
import { ForgeProfileLinkModule } from '@tylertech/forge-angular/profile-link';
import { ForgeQuantityFieldModule } from '@tylertech/forge-angular/quantity-field';
import { ForgeRadioModule } from '@tylertech/forge-angular/radio';
import { ForgeRadioGroupModule } from '@tylertech/forge-angular/radio-group';
import { ForgeResponsiveToolbarModule } from '@tylertech/forge-angular/responsive-toolbar';
import { ForgeScaffoldModule } from '@tylertech/forge-angular/scaffold';
import { ForgeSecretModule } from '@tylertech/forge-angular/secret';
import { ForgeSelectModule } from '@tylertech/forge-angular/select';
import { ForgeSelectDropdownModule } from '@tylertech/forge-angular/select-dropdown';
import { ForgeSkeletonModule } from '@tylertech/forge-angular/skeleton';
import { ForgeSkipLinkModule } from '@tylertech/forge-angular/skip-link';
import { ForgeSliderModule } from '@tylertech/forge-angular/slider';
import { ForgeSplitButtonModule } from '@tylertech/forge-angular/split-button';
import { ForgeSplitViewModule } from '@tylertech/forge-angular/split-view';
import { ForgeSplitViewPanelModule } from '@tylertech/forge-angular/split-view-panel';
import { ForgeStackModule } from '@tylertech/forge-angular/stack';
import { ForgeStateLayerModule } from '@tylertech/forge-angular/state-layer';
import { ForgeStepModule } from '@tylertech/forge-angular/step';
import { ForgeStepperModule } from '@tylertech/forge-angular/stepper';
import { ForgeStructuredCardModule } from '@tylertech/forge-angular/structured-card';
import { ForgeSwitchModule } from '@tylertech/forge-angular/switch';
import { ForgeTabModule } from '@tylertech/forge-angular/tab';
import { ForgeTabBarModule } from '@tylertech/forge-angular/tab-bar';
import { ForgeTableModule } from '@tylertech/forge-angular/table';
import { ForgeTextFieldModule } from '@tylertech/forge-angular/text-field';
import { ForgeThemeToggleModule } from '@tylertech/forge-angular/theme-toggle';
import { ForgeTimePickerModule } from '@tylertech/forge-angular/time-picker';
import { ForgeToastModule } from '@tylertech/forge-angular/toast';
import { ForgeToolbarModule } from '@tylertech/forge-angular/toolbar';
import { ForgeTooltipModule } from '@tylertech/forge-angular/tooltip';
import { ForgeUserProfileModule } from '@tylertech/forge-angular/user-profile';
import { ForgeViewModule } from '@tylertech/forge-angular/view';
import { ForgeViewSwitcherModule } from '@tylertech/forge-angular/view-switcher';
import { ForgeTreeModule } from '@tylertech/forge-angular/tree';
import { ForgeTabPanelModule } from '@tylertech/forge-angular/tab-panel';
import { ForgeTimelineModule } from '@tylertech/forge-angular/timeline';
import { ForgeTimelineBreakModule } from '@tylertech/forge-angular/timeline-break';
import { ForgeTimelineItemModule } from '@tylertech/forge-angular/timeline-item';

@NgModule({
  exports: [
    ForgeAccordionModule,
    ForgeAppBarModule,
    ForgeAppBarHelpButtonModule,
    ForgeAppBarMenuButtonModule,
    ForgeAppBarNotificationButtonModule,
    ForgeAppBarProfileButtonModule,
    ForgeAppBarSearchModule,
    ForgeAppLauncherModule,
    ForgeAppLauncherLinkModule,
    ForgeAppLayoutModule,
    ForgeAutocompleteModule,
    ForgeAvatarModule,
    ForgeBackdropModule,
    ForgeBadgeModule,
    ForgeBannerModule,
    ForgeBottomSheetModule,
    ForgeBusyIndicatorModule,
    ForgeButtonModule,
    ForgeButtonAreaModule,
    ForgeButtonToggleModule,
    ForgeButtonToggleGroupModule,
    ForgeCalendarModule,
    ForgeCardModule,
    ForgeCheckboxModule,
    ForgeChipModule,
    ForgeChipFieldModule,
    ForgeChipSetModule,
    ForgeCircularProgressModule,
    ForgeColorPickerModule,
    ForgeConfirmationDialogModule,
    ForgeContentScaffoldModule,
    ForgeCountCardModule,
    ForgeDatePickerModule,
    ForgeDateRangePickerModule,
    ForgeDeprecatedButtonModule,
    ForgeDeprecatedIconButtonModule,
    ForgeDialogModule,
    ForgeDividerModule,
    ForgeDrawerModule,
    ForgeExpansionPanelModule,
    ForgeFloatingActionButtonModule,
    ForgeFieldModule,
    ForgeFilePickerModule,
    ForgeFocusIndicatorModule,
    ForgeFooterModule,
    ForgeFooterItemModule,
    ForgeIconModule,
    ForgeIconButtonModule,
    ForgeInlineMessageModule,
    ForgeKbdModule,
    ForgeKeyModule,
    ForgeKeyboardShortcutModule,
    ForgeLabelModule,
    ForgeLabelValueModule,
    ForgeLandingPageLayoutModule,
    ForgeLinearProgressModule,
    ForgeListModule,
    ForgeListItemModule,
    ForgeMenuModule,
    ForgeMeterGroupModule,
    ForgeMiniDrawerModule,
    ForgeModalDrawerModule,
    ForgeMultiSelectHeaderModule,
    ForgeOpenIconModule,
    ForgeOptionModule,
    ForgeOptionGroupModule,
    ForgeOverlayModule,
    ForgePageStateModule,
    ForgePaginatorModule,
    ForgePopoverModule,
    ForgeProfileCardModule,
    ForgeProfileLinkModule,
    ForgeQuantityFieldModule,
    ForgeRadioModule,
    ForgeRadioGroupModule,
    ForgeResponsiveToolbarModule,
    ForgeScaffoldModule,
    ForgeSecretModule,
    ForgeSelectModule,
    ForgeSelectDropdownModule,
    ForgeSkeletonModule,
    ForgeSkipLinkModule,
    ForgeSliderModule,
    ForgeSplitButtonModule,
    ForgeSplitViewModule,
    ForgeSplitViewPanelModule,
    ForgeStackModule,
    ForgeStateLayerModule,
    ForgeStepModule,
    ForgeStepperModule,
    ForgeStructuredCardModule,
    ForgeSwitchModule,
    ForgeTabModule,
    ForgeTabBarModule,
    ForgeTabPanelModule,
    ForgeTableModule,
    ForgeTextFieldModule,
    ForgeThemeToggleModule,
    ForgeTimelineBreakModule,
    ForgeTimelineItemModule,
    ForgeTimelineModule,
    ForgeTimePickerModule,
    ForgeToastModule,
    ForgeToolbarModule,
    ForgeTooltipModule,
    ForgeTreeModule,
    ForgeUserProfileModule,
    ForgeViewModule,
    ForgeViewSwitcherModule
  ]
})
export class ForgeModule {}
