import { Component, CUSTOM_ELEMENTS_SCHEMA, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { defineButtonComponent } from '@tylertech/forge/button';

defineButtonComponent();

@Component({
  selector: 'app-root',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: '<forge-button variant="raised">Save</forge-button>'
})
class AppComponent {}

bootstrapApplication(AppComponent, { providers: [provideZonelessChangeDetection()] });
