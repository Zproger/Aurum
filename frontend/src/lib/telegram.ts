/**
 * Telegram Mini App shell: makes Aurum look like a standalone app when it is
 * opened inside Telegram (full screen, matching colours, native back button,
 * content kept clear of Telegram's own overlay buttons).
 *
 * Everything here is a no-op in an ordinary browser: telegram-web-app.js
 * defines `window.Telegram.WebApp` everywhere, but `initData` is only filled
 * in when Telegram actually launched the page. The script itself is loaded
 * only for such launches (loadTelegramWebApp), so a self-hosted instance
 * opened in a normal browser never contacts telegram.org.
 */

const TELEGRAM_SCRIPT_URL = "https://telegram.org/js/telegram-web-app.js?64";
// How long a Telegram launch waits for the bridge before rendering anyway.
const TELEGRAM_SCRIPT_TIMEOUT_MS = 4000;

/** True when Telegram opened this page as a Mini App. Telegram passes its
 * launch parameters (tgWebAppData, tgWebAppVersion, ...) in the URL hash;
 * after a reload inside the Mini App they survive only in the session
 * storage the official script keeps, and the native clients additionally
 * expose TelegramWebviewProxy. */
export function isTelegramLaunch(
  location: Pick<Location, "hash" | "search"> = window.location,
  storage: Pick<Storage, "getItem"> | null = safeSessionStorage(),
  host: object = window
): boolean {
  if (/(^|[#&?])tgWebApp(Data|Version|Platform)=/.test(`${location.hash}&${location.search}`)) return true;
  try {
    // The script writes "{}" here on every page it runs on, so only stored
    // launch parameters count — a bare key would keep plain browser tabs
    // that once loaded the script fetching it forever.
    const stored = storage?.getItem("__telegram__initParams");
    const params = stored ? (JSON.parse(stored) as Record<string, unknown>) : null;
    if (params && (params.tgWebAppData || params.tgWebAppVersion)) return true;
  } catch {
    // storage blocked or malformed — fall through to the other signals
  }
  return "TelegramWebviewProxy" in host;
}

function safeSessionStorage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** Loads telegram-web-app.js only for a Telegram launch. Resolves once the
 * bridge is ready (or failed / timed out — the app then renders as in a
 * browser); resolves immediately everywhere else. */
export function loadTelegramWebApp(): Promise<void> {
  if (!isTelegramLaunch() || window.Telegram?.WebApp) return Promise.resolve();
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = TELEGRAM_SCRIPT_URL;
    script.async = true;
    const timer = window.setTimeout(resolve, TELEGRAM_SCRIPT_TIMEOUT_MS);
    const done = () => {
      window.clearTimeout(timer);
      resolve();
    };
    script.addEventListener("load", done);
    script.addEventListener("error", done);
    document.head.append(script);
  });
}

type TelegramEvent = "fullscreenChanged" | "fullscreenFailed" | "safeAreaChanged" | "contentSafeAreaChanged" | "backButtonClicked";

export interface TelegramWebApp {
  initData?: string;
  platform?: string;
  isFullscreen?: boolean;
  ready?: () => void;
  expand?: () => void;
  isVersionAtLeast?: (version: string) => boolean;
  requestFullscreen?: () => void;
  disableVerticalSwipes?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  setBottomBarColor?: (color: string) => void;
  showConfirm?: (message: string, callback?: (confirmed: boolean) => void) => void;
  onEvent?: (event: TelegramEvent, handler: () => void) => void;
  offEvent?: (event: TelegramEvent, handler: () => void) => void;
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (handler: () => void) => void;
    offClick: (handler: () => void) => void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

/** The Mini App API, or null when the page was not launched by Telegram. */
export function telegramWebApp(): TelegramWebApp | null {
  const webApp = window.Telegram?.WebApp;
  return webApp?.initData ? webApp : null;
}

function supports(webApp: TelegramWebApp, version: string): boolean {
  return webApp.isVersionAtLeast?.(version) ?? false;
}

// Telegram accepts only #RRGGBB. The <meta name="theme-color"> is kept equal
// to --surface-0 by lib/theme.ts, so it is the single source of the colour.
function currentSurfaceColor(): string | null {
  const value = document.querySelector('meta[name="theme-color"]')?.getAttribute("content")?.trim() ?? "";
  return /^#[0-9a-f]{6}$/i.test(value) ? value : null;
}

function paintChrome(webApp: TelegramWebApp): void {
  const color = currentSurfaceColor();
  if (!color || !supports(webApp, "6.1")) return;
  webApp.setHeaderColor?.(color);
  webApp.setBackgroundColor?.(color);
  if (supports(webApp, "7.10")) webApp.setBottomBarColor?.(color);
}

// Full screen is meant for phones; on desktop Telegram it would cover the
// whole monitor, so there the regular expanded panel is kept.
const FULLSCREEN_PLATFORMS = new Set(["ios", "android", "android_x"]);

let initialized = false;

/** Call once at startup. Returns true when running inside Telegram. */
export function initTelegramShell(): boolean {
  const webApp = telegramWebApp();
  if (!webApp || initialized) return Boolean(webApp);
  initialized = true;
  const root = document.documentElement;
  root.classList.add("tg-app");

  webApp.ready?.();
  webApp.expand?.();
  // Scrolling a long list must not swipe the whole app closed.
  if (supports(webApp, "7.7")) webApp.disableVerticalSwipes?.();

  const syncFullscreen = () => root.classList.toggle("tg-fullscreen", Boolean(webApp.isFullscreen));
  if (supports(webApp, "8.0")) {
    webApp.onEvent?.("fullscreenChanged", syncFullscreen);
    if (FULLSCREEN_PLATFORMS.has(webApp.platform ?? "")) webApp.requestFullscreen?.();
  }
  syncFullscreen();

  paintChrome(webApp);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) new MutationObserver(() => paintChrome(webApp)).observe(meta, { attributes: true, attributeFilter: ["content"] });
  return true;
}
