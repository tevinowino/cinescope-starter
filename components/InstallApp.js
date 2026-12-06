"use client";

// components/InstallApp.js
//
// Everything about installing synox as an app, in one place:
//   <InstallProvider>   wraps the app; owns the browser's install prompt.
//   useInstallApp()     { isInstalled, install }.
//   <InstallButton />   an "Install App" button (hidden once installed).
//   <InstallPopup />    a dismissible nudge shown once in a while.
//
// Chromium browsers (Android, Windows, macOS, ChromeOS) hand us a
// `beforeinstallprompt` event, so `install()` shows the real install dialog.
// Safari and Firefox do not, so `install()` opens a short how-to dialog with
// the steps for the browser the visitor is on instead.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CloseIcon, DownloadIcon } from "./icons";
import { canOnlyInstallManually, detectInstallPlatform, installSteps } from "@/lib/installPlatform";

const InstallContext = createContext({ isInstalled: true, install: () => {}, canNudge: false });
const DISMISSED_KEY = "synox:install-dismissed-at";
const NUDGE_DELAY_MS = 12_000;
const NUDGE_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;

export function useInstallApp() {
  return useContext(InstallContext);
}

function isRunningAsApp() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

// What the browser tells us about itself, read without an effect: "<installed>|<platform>".
// The server snapshot assumes "installed" so nothing flashes before we know.
function readEnvironment() {
  const platform = detectInstallPlatform({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints });
  return `${isRunningAsApp()}|${platform}`;
}
const SERVER_ENVIRONMENT = "true|other";
const subscribeToNothing = () => () => {};

function HowToDialog({ platform, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="install-howto-heading"
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-[#252528] p-6 text-white shadow-2xl ring-1 ring-white/10 backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <h2 id="install-howto-heading" className="text-lg font-bold">
        Install synox
      </h2>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-gray-300">
        {installSteps(platform).map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <button
        type="button"
        onClick={onClose}
        className="mt-6 w-full cursor-pointer rounded-full bg-white px-5 py-2 text-sm font-bold text-black transition active:scale-[0.97]"
      >
        Got it
      </button>
    </dialog>
  );
}

export function InstallProvider({ children }) {
  const [promptEvent, setPromptEvent] = useState(null);
  const [justInstalled, setJustInstalled] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);
  const environment = useSyncExternalStore(subscribeToNothing, readEnvironment, () => SERVER_ENVIRONMENT);
  const [runningAsApp, platform] = environment.split("|");
  const isInstalled = runningAsApp === "true" || justInstalled;

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault(); // keep the event so our own button can show the dialog
      setPromptEvent(event);
    };
    const onInstalled = () => {
      setJustInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!promptEvent) {
      setShowHowTo(true);
      return;
    }
    promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    setPromptEvent(null); // a prompt event can only be used once
    if (outcome === "accepted") setJustInstalled(true);
  }, [promptEvent]);

  const value = useMemo(
    () => ({ isInstalled, install, canNudge: Boolean(promptEvent) || canOnlyInstallManually(platform) }),
    [isInstalled, install, promptEvent, platform]
  );

  return (
    <InstallContext.Provider value={value}>
      {children}
      {showHowTo && <HowToDialog platform={platform} onClose={() => setShowHowTo(false)} />}
    </InstallContext.Provider>
  );
}

export function InstallButton({ className, children = "Install App" }) {
  const { isInstalled, install } = useInstallApp();
  if (isInstalled) return null;

  return (
    <button type="button" onClick={install} className={className}>
      <DownloadIcon className="size-4 shrink-0" />
      {children}
    </button>
  );
}

// A one-off nudge: appears after a short delay when installing is possible,
// and stays away for two weeks once dismissed.
export function InstallPopup() {
  const { isInstalled, install, canNudge } = useInstallApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isInstalled || !canNudge) return;
    const dismissedAt = Number(localStorage.getItem(DISMISSED_KEY));
    if (dismissedAt && Date.now() - dismissedAt < NUDGE_COOLDOWN_MS) return;
    const timer = setTimeout(() => setVisible(true), NUDGE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isInstalled, canNudge]);

  function dismiss() {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    setVisible(false);
  }

  if (!visible || isInstalled) return null;

  return (
    <aside
      role="dialog"
      aria-label="Install synox"
      className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-[#252528]/95 p-4 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-xl lg:inset-x-auto lg:bottom-6 lg:right-6 lg:mx-0"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-brand">
        <DownloadIcon className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">Install synox</p>
        <p className="text-xs text-gray-400">Open it like an app, straight from your home screen or desktop.</p>
      </div>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          install();
        }}
        className="shrink-0 cursor-pointer rounded-full bg-white px-4 py-1.5 text-sm font-bold text-black transition active:scale-95"
      >
        Install
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Not now"
        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 transition hover:text-white"
      >
        <CloseIcon className="size-4" />
      </button>
    </aside>
  );
}
