import { Component, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { ForgeButtonModule } from '@tylertech/forge-angular';

@Component({
  selector: 'app-root',
  imports: [ForgeButtonModule],
  template: '<forge-button variant="raised">Save</forge-button>'
})
class AppComponent {}

bootstrapApplication(AppComponent, { providers: [provideZonelessChangeDetection()] });
