/**
 * Sends visitors of the deployed Forge Storybook to the matching page on the docs site.
 *
 * GitHub Pages can't send a 301, so this runs as the first script in the Storybook head and
 * replaces the location before the UI loads. It only runs for the top-level window on the
 * deployed v3 site: the docs site's Playground tab iframes this Storybook, and PR previews and
 * local dev have to keep working.
 */
(() => {
  const DOCS_ORIGIN = 'https://tylerforge.design';
  const STORYBOOK_HOST = 'forge.tylerdev.io';
  const STORYBOOK_PATH = '/forge/v3/';

  // Not on the docs site yet, so these stay browsable in Storybook. Remove once migrated.
  const EXCLUDED_PREFIXES = ['rich-text-editor-'];

  const DOCS_COMPONENTS = [
    'accordion', 'app-bar', 'app-launcher', 'app-layout', 'autocomplete', 'avatar', 'badge', 'banner', 'breadcrumb',
    'busy-indicator', 'button', 'button-area', 'button-toggle', 'calendar', 'card', 'checkbox', 'chip', 'chip-field',
    'circular-progress', 'color-picker', 'confirmation-dialog', 'count-card', 'date-picker', 'date-range-picker',
    'dialog', 'divider', 'drawer', 'expansion-panel', 'fab', 'file-picker', 'footer', 'icon', 'icon-button',
    'inline-message', 'kbd', 'key', 'keyboard-shortcut', 'label', 'label-value', 'landing-page-layout',
    'linear-progress', 'list', 'listbox', 'menu', 'meter', 'multi-select-header', 'page-state', 'paginator',
    'popover', 'process-stepper', 'quantity-field', 'radio', 'responsive-toolbar', 'scaffold', 'secret', 'select',
    'skeleton', 'skip-link', 'slider', 'split-button', 'split-view', 'stack', 'stepper', 'structured-card', 'switch',
    'table', 'tabs', 'text-field', 'time-picker', 'timeline', 'timestamp', 'toast', 'toolbar', 'tooltip', 'tree',
    'user-profile', 'view-switcher'
  ];

  const COMPONENT_ALIASES = {
    chips: 'chip',
    'floating-action-button': 'fab'
  };

  const PAGES = {
    home: '/',
    'getting-started-installation': '/developing/installation/',
    'getting-started-usage': '/developing/usage/',
    'getting-started-typography': '/developing/typography/',
    'getting-started-theming': '/developing/theming/',
    'getting-started-customization': '/developing/theming/',
    'getting-started-ai-styles': '/developing/theming/',
    'getting-started-icons': '/icons/usage/',
    'getting-started-illustrations': '/developing/illustrations/',
    'getting-started-accessibility': '/developing/accessibility/',
    'getting-started-global-configuration': '/developing/global-configuration/',
    'getting-started-forms': '/developing/forms/',
    'getting-started-sass-library': '/developing/sass-library/',
    'getting-started-css-only-components': '/developing/css-only-components/',
    'getting-started-forge-mcp-server': '/developing/mcp-server/',
    'getting-started-tailwind-css': '/developing/tailwind/',
    'frameworks-angular': '/developing/frameworks/angular/',
    'frameworks-blazor': '/developing/frameworks/blazor/',
    'frameworks-react': '/developing/frameworks/react/',
    'frameworks-svelte': '/developing/frameworks/svelte/',
    'frameworks-vue': '/developing/frameworks/vue/',
    'design-tokens-introduction': '/tokens/',
    'design-tokens-animation': '/tokens/animation/',
    'design-tokens-border': '/tokens/border/',
    'design-tokens-color': '/tokens/color/',
    'design-tokens-elevation': '/tokens/elevation/',
    'design-tokens-layering': '/tokens/layering/',
    'design-tokens-shape': '/tokens/shape/',
    'design-tokens-spacing': '/tokens/spacing/',
    'design-tokens-typography': '/tokens/typography/',
    'about-changelog': '/changelog/',
    'faq-dropdown-options': '/components/select/usage/',
    'recipes-accessibility-skip-to-main-content': '/components/skip-link/usage/',
    'recipes-tailwind-layouts': '/developing/tailwind/',
    recipes: '/blocks/'
  };

  const longestPrefixMatch = (id, candidates) =>
    candidates.filter(candidate => id === candidate || id.startsWith(`${candidate}-`)).sort((a, b) => b.length - a.length)[0];

  const resolveComponent = name => {
    const slug = COMPONENT_ALIASES[name] ?? longestPrefixMatch(name, DOCS_COMPONENTS);
    return slug ? `/components/${slug}/usage/` : '/components/';
  };

  const resolvePath = id => {
    if (!id) {
      return '/';
    }
    if (id.startsWith('components-')) {
      return resolveComponent(id.slice('components-'.length));
    }
    const page = longestPrefixMatch(id, Object.keys(PAGES));
    return page ? PAGES[page] : '/';
  };

  const isEmbedded = window.self !== window.top;
  const isDeployedSite = location.hostname === STORYBOOK_HOST && location.pathname.startsWith(STORYBOOK_PATH);
  if (isEmbedded || !isDeployedSite) {
    return;
  }

  const params = new URLSearchParams(location.search);
  const storyPath = params.get('id') ?? params.get('path')?.replace(/^\/(docs|story)\//, '') ?? '';
  const id = storyPath.split('--')[0];
  if (EXCLUDED_PREFIXES.some(prefix => id.startsWith(prefix))) {
    return;
  }

  location.replace(`${DOCS_ORIGIN}${resolvePath(id)}`);
})();
