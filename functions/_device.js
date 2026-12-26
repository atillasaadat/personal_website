// Classify a visitor's device from the User-Agent (and, for iPads, a touch
// hint). Returns coarse labels only, so nothing here identifies a person:
//   device:  'phone' | 'tablet' | 'desktop'
//   os:      'iOS' | 'iPadOS' | 'Android' | 'macOS' | 'Windows' | 'ChromeOS' | 'Linux' | 'Other'
//   browser: 'Safari' | 'Chrome' | 'Edge' | 'Firefox' | 'Opera' | 'Samsung Internet' |
//            'LinkedIn app' | 'Instagram app' | 'Facebook app' | 'Other'
//
// Why `touchPoints`: since iPadOS 13 Safari sends a Mac UA ("Macintosh"), so an
// iPad reads as a desktop Mac. A real Mac has no touch screen, so a "Macintosh"
// UA that reports more than one touch point (navigator.maxTouchPoints, passed
// by the beacon) is an iPad.
//
// In-app browsers are called out because they say where the visit came from:
// someone opening the site inside the LinkedIn app is usually a recruiter
// following a link from a message or profile.
export function deviceInfo(ua, touchPoints) {
  ua = String(ua || '');
  const touch = Number.isFinite(touchPoints) ? touchPoints : 0;

  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  const iphone = /iPhone|iPod/.test(ua);
  const android = /Android/.test(ua);

  let os = 'Other';
  if (ipad) os = 'iPadOS';
  else if (iphone) os = 'iOS';
  else if (android) os = 'Android';
  else if (/CrOS/.test(ua)) os = 'ChromeOS';
  else if (/Windows/.test(ua)) os = 'Windows';
  else if (/Macintosh|Mac OS X/.test(ua)) os = 'macOS';
  else if (/Linux|X11/.test(ua)) os = 'Linux';

  let device = 'desktop';
  if (ipad) device = 'tablet';
  else if (iphone) device = 'phone';
  else if (android) device = /Mobile/.test(ua) ? 'phone' : 'tablet';
  else if (/Windows Phone|Mobile/.test(ua)) device = 'phone';
  else if (/Tablet|PlayBook|Silk/.test(ua)) device = 'tablet';

  // Order matters: most browsers' UAs also contain "Chrome" and "Safari".
  let browser = 'Other';
  if (/LinkedInApp/.test(ua)) browser = 'LinkedIn app';
  else if (/Instagram/.test(ua)) browser = 'Instagram app';
  else if (/FBAN|FBAV|FB_IAB/.test(ua)) browser = 'Facebook app';
  else if (/EdgA?\/|Edg\/|EdgiOS\//.test(ua)) browser = 'Edge';
  else if (/OPR\/|OPiOS\/|Opera/.test(ua)) browser = 'Opera';
  else if (/SamsungBrowser/.test(ua)) browser = 'Samsung Internet';
  else if (/Firefox\/|FxiOS\//.test(ua)) browser = 'Firefox';
  else if (/Chrome\/|CriOS\//.test(ua)) browser = 'Chrome';
  else if (/Safari\//.test(ua) || /Version\/[\d.]+.*Mobile/.test(ua)) browser = 'Safari';

  return { device, os, browser };
}
