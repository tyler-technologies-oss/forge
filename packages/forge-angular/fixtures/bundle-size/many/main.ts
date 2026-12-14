import { Component, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  ForgeAppBarModule,
  ForgeAvatarModule,
  ForgeBadgeModule,
  ForgeBannerModule,
  ForgeButtonModule,
  ForgeCardModule,
  ForgeCheckboxModule,
  ForgeChipSetModule,
  ForgeDatePickerModule,
  ForgeDialogModule,
  ForgeDividerModule,
  ForgeDrawerModule,
  ForgeExpansionPanelModule,
  ForgeIconButtonModule,
  ForgeLinearProgressModule,
  ForgeListModule,
  ForgeMenuModule,
  ForgePaginatorModule,
  ForgePopoverModule,
  ForgeRadioGroupModule,
  ForgeScaffoldModule,
  ForgeSelectModule,
  ForgeSwitchModule,
  ForgeTabBarModule,
  ForgeTableModule,
  ForgeTextFieldModule,
  ForgeToastModule,
  ForgeToolbarModule,
  ForgeTooltipModule
} from '@tylertech/forge-angular';

@Component({
  selector: 'app-root',
  imports: [
    ForgeAppBarModule,
    ForgeAvatarModule,
    ForgeBadgeModule,
    ForgeBannerModule,
    ForgeButtonModule,
    ForgeCardModule,
    ForgeCheckboxModule,
    ForgeChipSetModule,
    ForgeDatePickerModule,
    ForgeDialogModule,
    ForgeDividerModule,
    ForgeDrawerModule,
    ForgeExpansionPanelModule,
    ForgeIconButtonModule,
    ForgeLinearProgressModule,
    ForgeListModule,
    ForgeMenuModule,
    ForgePaginatorModule,
    ForgePopoverModule,
    ForgeRadioGroupModule,
    ForgeScaffoldModule,
    ForgeSelectModule,
    ForgeSwitchModule,
    ForgeTabBarModule,
    ForgeTableModule,
    ForgeTextFieldModule,
    ForgeToastModule,
    ForgeToolbarModule,
    ForgeTooltipModule
  ],
  template: '<forge-button variant="raised">Save</forge-button>'
})
class AppComponent {}

bootstrapApplication(AppComponent, { providers: [provideZonelessChangeDetection()] });
