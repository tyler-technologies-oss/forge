import { getCookie, setCookie } from '$src/utils/utils';

const THEME_COOKIE_NAME = 'forge-theme';
const THEME_IDENTIFIER_LIGHT = 'light';
const THEME_IDENTIFIER_DARK = 'dark';
const NEXT_COOKIE_NAME = 'forge-next';
const NEXT_QUERY_PARAM = 'next';
const DARK_QUERY_PARAM = 'dark';
const ENABLED_IDENTIFIER = 'true';
const STYLE_TAG_ID = 'forge-theme-style';
const NEXT_ON_COLOR = '#2e7d32';
const NEXT_OFF_COLOR = '#d32f2f';

interface IThemeStyles {
  dark?: string;
  next?: string;
  nextDark?: string;
}

interface IThemeState {
  dark: boolean;
  next: boolean;
}

const styles: IThemeStyles = {};
const state: IThemeState = { dark: false, next: false };

export async function toggleDarkTheme(): Promise<boolean> {
  state.dark = !state.dark;
  await preloadStyles();
  applyThemeStyles();
  return state.dark;
}

export async function toggleNextTheme(): Promise<boolean> {
  state.next = !state.next;
  await preloadStyles();
  applyThemeStyles();
  return state.next;
}

export async function listenThemeChange(): Promise<void> {
  state.dark = detectDarkTheme();
  state.next = detectNextTheme();

  if (state.dark || state.next) {
    await preloadStyles();
    applyThemeStyles();
  } else {
    preloadStyles();
  }

  const darkThemeButton = document.querySelector('#dark-theme-button');
  const forgeIcon = darkThemeButton?.querySelector('forge-icon') as (HTMLElement & { name: string }) | null;

  if (forgeIcon) {
    forgeIcon.name = state.dark ? 'wb_sunny' : 'brightness_3';
  }

  darkThemeButton?.addEventListener('click', async () => {
    const isDark = await toggleDarkTheme();
    if (forgeIcon) {
      forgeIcon.name = isDark ? 'wb_sunny' : 'brightness_3';
    }
    setCookie(THEME_COOKIE_NAME, isDark ? THEME_IDENTIFIER_DARK : THEME_IDENTIFIER_LIGHT);
  });

  const nextThemeButton = document.querySelector('#next-theme-button') as (HTMLElement & { variant: string }) | null;
  syncNextButton(nextThemeButton);

  nextThemeButton?.addEventListener('click', async () => {
    const isNext = await toggleNextTheme();
    syncNextButton(nextThemeButton);
    setCookie(NEXT_COOKIE_NAME, isNext ? ENABLED_IDENTIFIER : 'false');
  });
}

async function preloadStyles(): Promise<void> {
  const [dark, next, nextDark] = (await Promise.all([
    import('@tylertech/forge/forge-dark.scss?inline'),
    import('@tylertech/forge/forge-next.scss?inline'),
    import('@tylertech/forge/forge-next-dark.scss?inline')
  ])) as Array<{ default: string } | undefined>;
  styles.dark = dark?.default;
  styles.next = next?.default;
  styles.nextDark = nextDark?.default;
}

function getActiveStyles(): string | undefined {
  if (state.next) {
    return state.dark ? styles.nextDark : styles.next;
  }
  return state.dark ? styles.dark : undefined;
}

function applyThemeStyles(): void {
  document.head.querySelector(`#${STYLE_TAG_ID}`)?.remove();

  const css = getActiveStyles();
  if (!css) {
    return;
  }

  const styleTag = document.createElement('style');
  styleTag.id = STYLE_TAG_ID;
  styleTag.setAttribute('type', 'text/css');
  styleTag.textContent = css;
  document.head.appendChild(styleTag);
}

function syncNextButton(button: (HTMLElement & { variant: string }) | null): void {
  if (!button) {
    return;
  }
  button.setAttribute('aria-pressed', String(state.next));
  const indicator = document.querySelector<HTMLElement>('#next-theme-indicator');
  if (indicator) {
    indicator.style.background = state.next ? NEXT_ON_COLOR : NEXT_OFF_COLOR;
  }
  const tooltip = document.querySelector('#next-theme-tooltip');
  if (tooltip) {
    tooltip.textContent = state.next ? 'Forge next: on (click to turn off)' : 'Forge next: off (click to turn on)';
  }
}

function detectDarkTheme(): boolean {
  const queryValue = new URLSearchParams(window.location.search).get(DARK_QUERY_PARAM);
  if (queryValue !== null) {
    return queryValue === '1' || queryValue === ENABLED_IDENTIFIER;
  }
  const cookieVal = getCookie(THEME_COOKIE_NAME);
  if (cookieVal) {
    return cookieVal === THEME_IDENTIFIER_DARK;
  }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  setCookie(THEME_COOKIE_NAME, prefersDark ? THEME_IDENTIFIER_DARK : THEME_IDENTIFIER_LIGHT);
  return prefersDark;
}

function detectNextTheme(): boolean {
  const queryValue = new URLSearchParams(window.location.search).get(NEXT_QUERY_PARAM);
  if (queryValue !== null) {
    return queryValue === '1' || queryValue === ENABLED_IDENTIFIER;
  }
  return getCookie(NEXT_COOKIE_NAME) === ENABLED_IDENTIFIER;
}
