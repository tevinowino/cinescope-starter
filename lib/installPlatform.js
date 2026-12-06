// lib/installPlatform.js
//
// Browsers that cannot show an install prompt themselves (Safari on iPhone,
// iPad and Mac; Firefox) need the visitor to do it from the browser's own menu.
// This works out which browser we are in and returns the steps to show.
// Pure: the caller passes in what it read from `navigator`.

// -> "ios" | "safari-mac" | "firefox" | "other"
export function detectInstallPlatform({ userAgent = "", maxTouchPoints = 0 }) {
  // iPadOS reports itself as a Mac, but a Mac has no touch points.
  const isIOS = /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
  if (isIOS) return "ios";
  const isSafari = /Safari/.test(userAgent) && !/Chrome|Chromium|Edg|OPR|Android/.test(userAgent);
  if (isSafari && /Macintosh/.test(userAgent)) return "safari-mac";
  if (/Firefox/.test(userAgent)) return "firefox";
  return "other";
}

const STEPS = {
  ios: [
    "Tap the Share button in Safari's toolbar.",
    "Scroll down and choose “Add to Home Screen”.",
    "Tap “Add”. synox opens like any other app.",
  ],
  "safari-mac": ["In Safari's menu bar, choose File.", "Choose “Add to Dock…”.", "Click “Add”."],
  firefox: [
    "Firefox on desktop can't install web apps. Open synox in Chrome, Edge or Safari to install it.",
    "On Android, open Firefox's menu and choose “Install”.",
  ],
  other: [
    "Open your browser's menu.",
    "Choose “Install synox” (or “Add to Home screen” on a phone).",
    "Confirm the prompt.",
  ],
};

export function installSteps(platform) {
  return STEPS[platform] ?? STEPS.other;
}

// Safari on iOS is the one place nothing else can prompt, so we nudge there too.
export function canOnlyInstallManually(platform) {
  return platform === "ios" || platform === "safari-mac";
}
