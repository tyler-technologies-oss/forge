import { listenThemeChange } from '$src/theme/theme';

// Styles
import '$src/shared.scss';
import '@tylertech/forge/forge-core.scss';
import '@tylertech/forge/forge.scss';

// Components
import '@tylertech/forge/scaffold';
import '@tylertech/forge/app-bar';
import '@tylertech/forge/card';
import '@tylertech/forge/icon-button';
import '@tylertech/forge/icon';
import '@tylertech/forge/toolbar';
import '@tylertech/forge/toast';
import '@tylertech/forge/list';
import '@tylertech/forge/drawer';
import '@tylertech/forge/button';
import '@tylertech/forge/checkbox';
import '@tylertech/forge/radio';
import '@tylertech/forge/switch';
import '@tylertech/forge/input/text-input';
import '@tylertech/forge/input/number-input';
import '@tylertech/forge/input/select-input';
import '@tylertech/forge/input/time-input';
import '@tylertech/forge/tooltip';
import '@tylertech/forge/stack';
import '@tylertech/forge/expansion-panel';
import '@tylertech/forge/open-icon';

// Icons
import { tylIconForgeLogo, tylIconBrightness3, tylIconWbSunny, tylIconColorLens } from '@tylertech/tyler-icons';
import { IconRegistry } from '@tylertech/forge/icon';

IconRegistry.define([tylIconForgeLogo, tylIconWbSunny, tylIconBrightness3, tylIconColorLens]);

listenThemeChange();

await Promise.allSettled([
  window.customElements.whenDefined('forge-app-bar'),
  window.customElements.whenDefined('forge-scaffold'),
  window.customElements.whenDefined('forge-card')
]);

document.body.classList.add('ready');
