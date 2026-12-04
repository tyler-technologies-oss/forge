/**
 * Redirects from the retired Docusaurus site that previously lived at tylerforge.design.
 * Old URLs are taken from that site's sitemap. Pages without a direct equivalent point at
 * the closest section landing page.
 */

const COMPONENTS = '/components/';
const BLOCKS = '/blocks/';
const BLOG = '/blog/';

const componentUsage = (id: string): string => `/components/${id}/usage/`;

const componentRedirects: Record<string, string> = {
  'app-bar/app-bar': componentUsage('app-bar'),
  'app-bar/app-launcher': componentUsage('app-launcher'),
  'app-bar/help-button': componentUsage('app-bar'),
  'app-bar/menu-button': componentUsage('app-bar'),
  'app-bar/notifications': componentUsage('app-bar'),
  'app-bar/profile': componentUsage('app-bar'),
  'app-bar/search': componentUsage('app-bar'),
  'buttons/button': componentUsage('button'),
  'buttons/floating-action-button': componentUsage('fab'),
  'buttons/icon-button': componentUsage('icon-button'),
  'buttons/split-button': componentUsage('split-button'),
  'cards/card': componentUsage('card'),
  'controls/button-toggle': componentUsage('button-toggle'),
  'controls/checkbox': componentUsage('checkbox'),
  'controls/radio-button': componentUsage('radio'),
  'controls/switch': componentUsage('switch'),
  'date-and-time/calendar': componentUsage('calendar'),
  'date-and-time/date-picker': componentUsage('date-picker'),
  'date-and-time/date-range-picker': componentUsage('date-range-picker'),
  'fields/autocomplete': componentUsage('autocomplete'),
  'fields/chip-field': componentUsage('chip-field'),
  'fields/file-picker': componentUsage('file-picker'),
  'fields/label-value': componentUsage('label-value'),
  'fields/select': componentUsage('select'),
  'fields/slider': componentUsage('slider'),
  'fields/text-field': componentUsage('text-field'),
  'fields/time-picker': componentUsage('time-picker'),
  'layouts/landing-page-layout': componentUsage('landing-page-layout'),
  'layouts/scaffold': componentUsage('scaffold'),
  'lists/list': componentUsage('list'),
  'navigation/drawer': componentUsage('drawer'),
  'navigation/menu': componentUsage('menu'),
  'navigation/navigation-drawer': componentUsage('drawer'),
  'navigation/tabs': componentUsage('tabs'),
  'notifications-and-messages/badge': componentUsage('badge'),
  'notifications-and-messages/banner': componentUsage('banner'),
  'notifications-and-messages/bottom-sheet': COMPONENTS,
  'notifications-and-messages/busy-indicator': componentUsage('busy-indicator'),
  'notifications-and-messages/dialog': componentUsage('dialog'),
  'notifications-and-messages/inline-message': componentUsage('inline-message'),
  'notifications-and-messages/toast': componentUsage('toast'),
  'notifications-and-messages/tooltip': componentUsage('tooltip'),
  'page/accordion': componentUsage('accordion'),
  'page/divider': componentUsage('divider'),
  'page/expansion-panel': componentUsage('expansion-panel'),
  'page/filter-sidesheet': COMPONENTS,
  'page/footer': COMPONENTS,
  'page/page-state': componentUsage('page-state'),
  'page/split-view': componentUsage('split-view'),
  'page/toolbar': componentUsage('toolbar'),
  'progress-and-loading/circular-progress': componentUsage('circular-progress'),
  'progress-and-loading/linear-progress': componentUsage('linear-progress'),
  'progress-and-loading/skeleton': componentUsage('skeleton'),
  'steppers/stepper': componentUsage('stepper'),
  'table/paginator': componentUsage('paginator'),
  'table/table': componentUsage('table'),
  'utilities/avatar': componentUsage('avatar'),
  'utilities/chips': componentUsage('chip'),
  'utilities/color-picker': componentUsage('color-picker'),
  'utilities/icon': componentUsage('icon'),
  'utilities/popup': componentUsage('popover'),
  'utilities/view-switcher': componentUsage('view-switcher')
};

const patternRedirects: Record<string, string> = {
  accessibility: '/developing/accessibility/',
  calendar: componentUsage('calendar'),
  collections: BLOCKS,
  forms: '/developing/forms/',
  'layout/grid': '/designing/layout/',
  'layout/introduction': '/designing/layout/',
  'layout/page-layouts': '/designing/layout/',
  'navigation/hierarchical': '/designing/layout/',
  'navigation/primary': '/designing/layout/',
  'other/adaptive-design': '/designing/layout/',
  'other/data-visualization': BLOCKS,
  'other/drag-and-drop/overview': BLOCKS,
  'other/email-templates': BLOCKS,
  'other/modality': componentUsage('dialog'),
  'other/native-mobile/gallery': BLOCKS,
  'other/native-mobile/overview': BLOCKS,
  'other/system-communication': BLOCKS,
  'progress-and-loading': BLOCKS,
  'search-and-filter': BLOCKS
};

const recipes = [
  'accessibility/skip-to-main-content',
  'app-bar-about/complex',
  'app-bar-about/simple',
  'card/generic',
  'card/profile',
  'card/request',
  'dialog/generic',
  'empty-state/no-search-result',
  'error-pages/broken-file',
  'error-pages/coming-soon',
  'error-pages/generic-400',
  'error-pages/internal-server-error-500',
  'error-pages/logged-out',
  'error-pages/maintenance-mode',
  'error-pages/no-search-results',
  'error-pages/not-found-404',
  'error-pages/offline',
  'error-pages/out-of-date-browser',
  'error-pages/password-link-expired',
  'error-pages/session-timeout',
  'error-pages/unauthorized-401-and-403',
  'error-pages/unauthorized-401-and-403-v2',
  'error-pages/unlicensed',
  'error-pages/unsupported-browser',
  'file-picker/with-image-gallery',
  'file-picker/with-list',
  'label-value/horizontal',
  'navigation-drawer/backoffice',
  'navigation-drawer/complex',
  'navigation-drawer/expanders',
  'navigation-drawer/public',
  'navigation-drawer/sections',
  'page-layout/generic',
  'page-layout/responsive-grid',
  'table/expandable-rows',
  'table/hover-icon-actions',
  'table/icon-actions',
  'table/mobile',
  'table/multi-select',
  'table/text-actions',
  'toolbar/footer',
  'toolbar/secondary',
  'toolbar/with-dialog'
];

const blogPosts = [
  '2020/05/06/package-dependencies',
  '2022/05/02/upgrade-guide-forge-2',
  '2023/02/03/forge-website-redesign',
  '2023/02/10/split-view-component',
  '2023/03/22/angular-proxies',
  '2023/05/05/adopting-container-queries',
  '2024/04/02/forge-3-coming-soon',
  '2024/06/10/forge-3-generally-available',
  '2025/02/06/forge-2025',
  '2025/05/20/consolidated-tyler-icons-library',
  '2025/06/11/forge-extended',
  '2025/11/05/forge-mcp-server',
  '2026/04/29/forge-tailwind'
];

const blogTags = [
  'accessibility',
  'angular',
  'components',
  'css',
  'custom-elements',
  'design-system',
  'extended',
  'forge',
  'icons',
  'layout',
  'mcp',
  'npm',
  'patterns',
  'responsive-design',
  'tailwind',
  'tcw',
  'upgrade',
  'web-components',
  'welcome'
];

const prefixed = (prefix: string, map: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(map).map(([from, to]) => [`${prefix}/${from}`, to]));

const allTo = (prefix: string, paths: string[], to: string): Record<string, string> => Object.fromEntries(paths.map(path => [`${prefix}/${path}`, to]));

const removedPageRedirects: Record<string, string> = {
  '/developing/customization': '/developing/theming/',
  '/faq/focus-indicator-clipping': '/developing/accessibility/',
  '/faq/dropdown-options': '/',
  '/about/roadmap': '/changelog/',
  '/about/changelog': '/changelog/'
};

export const LEGACY_REDIRECTS: Record<string, string> = {
  '/get-started': '/',
  '/search': '/',
  '/assets': '/icons/usage/',
  '/assets/icon-library': '/icons/library/',
  '/content': '/designing/getting-started/',
  '/content/glossary': '/designing/getting-started/',
  '/styles': '/designing/getting-started/',
  '/styles/color': '/designing/color/',
  '/styles/spacing': '/designing/spacing/',
  '/styles/typography': '/designing/typography/',
  '/patterns': BLOCKS,
  '/recipes': BLOCKS,
  '/blog/archive': BLOG,
  '/blog/authors': BLOG,
  '/blog/tags': BLOG,
  ...prefixed('/components', componentRedirects),
  ...prefixed('/patterns', patternRedirects),
  ...allTo('/recipes', recipes, BLOCKS),
  ...allTo('/blog', blogPosts, BLOG),
  ...allTo('/blog/tags', blogTags, BLOG),
  ...removedPageRedirects
};
