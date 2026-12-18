export const VIEWPORT_MEDIA_QUERIES = {
  tablet: '(min-width: 40rem)',
  desktop: '(min-width: 64rem)',
} as const;

function getPlatform(userAgent: string, isDesktopModeIPad: boolean) {
  if (isDesktopModeIPad || /\biPad\b/i.test(userAgent)) return 'iPadOS';
  if (/\b(iPhone|iPod)\b/i.test(userAgent)) return 'iOS';
  if (/\bWindows Phone\b/i.test(userAgent)) return 'Windows';
  if (/\bAndroid\b/i.test(userAgent)) return 'Android';
  if (/\bCrOS\b/i.test(userAgent)) return 'ChromeOS';
  if (/\bWindows\b/i.test(userAgent)) return 'Windows';
  if (/\bMacintosh\b/i.test(userAgent)) return 'macOS';
  if (/\bLinux\b/i.test(userAgent)) return 'Linux';
  return 'unknown';
}

function getDeviceType(userAgent: string, platform: ReturnType<typeof getPlatform>) {
  if (/smart[- ]?tv|googletv|android tv|hbbtv|appletv|web[o0]s|roku|\baft\w+\b/i.test(userAgent)) {
    return 'smarttv';
  }
  if (/playstation|\bxbox\b|\bnintendo\b/i.test(userAgent)) return 'console';
  if (/\bwatch\b/i.test(userAgent)) return 'wearable';
  if (platform === 'iPadOS' || /\btablet\b/i.test(userAgent)) return 'tablet';
  if (/\b(mobi|mobile|windows phone)\b/i.test(userAgent) || platform === 'iOS') return 'mobile';
  if (platform === 'Android') return 'tablet';
  if (platform === 'unknown') return 'unknown';
  return 'desktop';
}

function getViewportSize(browser: Window) {
  if (browser.matchMedia(VIEWPORT_MEDIA_QUERIES.desktop).matches) return 'desktop';
  if (browser.matchMedia(VIEWPORT_MEDIA_QUERIES.tablet).matches) return 'tablet';
  return 'mobile';
}

export function getDeviceInfo(requestHeaders?: Pick<Headers, 'get'>) {
  const browser = typeof window === 'undefined' ? undefined : window;
  const userAgent = requestHeaders
    ? (requestHeaders.get('user-agent') ?? '')
    : (browser?.navigator.userAgent ?? '');

  // سافاری آیپد در حالت دسکتاپ می‌تواند خودش را مک معرفی کند.
  const isDesktopModeIPad =
    !requestHeaders &&
    /\bMacintosh\b/i.test(userAgent) &&
    (browser?.navigator.maxTouchPoints ?? 0) > 1;
  const platform = getPlatform(userAgent, isDesktopModeIPad);

  return {
    deviceType: getDeviceType(userAgent, platform),
    platform,
    viewport: browser
      ? { width: browser.innerWidth, height: browser.innerHeight, size: getViewportSize(browser) }
      : null,
    screen: browser ? { width: browser.screen.width, height: browser.screen.height } : null,
  };
}
