import { Component } from '@angular/core';
import type { LandingPageLayoutMode } from '@tylertech/forge/landing-page-layout';
import { ForgeButtonModule, ForgeCardModule, ForgeLandingPageLayoutModule } from '@tylertech/forge-angular';
import { DemoCardComponent } from '../../../components/demo-card/demo-card.component';

@Component({
  selector: 'app-landing-page-layout',
  templateUrl: './landing-page-layout.component.html',
  styleUrls: ['./landing-page-layout.component.scss'],
  imports: [DemoCardComponent, ForgeButtonModule, ForgeCardModule, ForgeLandingPageLayoutModule]
})
export class LandingPageLayoutComponent {
  public mode: LandingPageLayoutMode = 'two-third';
  public year = new Date().getFullYear();
}
