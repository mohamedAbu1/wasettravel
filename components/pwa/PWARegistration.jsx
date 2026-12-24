"use client";

import { useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";

const DISMISS_KEY = "wasettravel-pwa-install-dismissed";

export default function PWARegistration() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const isStandalone = window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
    const isIOSDevice = /iPad|iPhone|iPod/.test(window.navigator.userAgent) || (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
    const isAndroidDevice = /Android/i.test(window.navigator.userAgent);
    const wasDismissed = window.sessionStorage.getItem(DISMISS_KEY) === "1";

    setIsIOS(isIOSDevice);
    setIsAndroid(isAndroidDevice);

    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
      if (!isStandalone && !wasDismissed) setIsVisible(true);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setIsVisible(false);
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    if (!isStandalone && !wasDismissed && (isIOSDevice || isAndroidDevice)) setIsVisible(true);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // PWA support is progressive; a registration failure must not affect browsing.
      });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (!isVisible) return null;

  const canInstall = Boolean(installPrompt);
  const showInstallButton = isIOS || canInstall;

  const installApp = async () => {
    if (isIOS) {
      if (typeof navigator.share !== "function") return;

      try {
        await navigator.share({
          title: "WasetTravel",
          text: "Add WasetTravel to your Home Screen",
          url: window.location.href,
        });
      } catch (error) {
        // Closing the native share sheet is an expected user action.
      }
      return;
    }

    // Android can only open the native install dialog after Chrome emits this event.
    // Do not expand a misleading instruction panel when the browser is not eligible.
    if (!installPrompt) return;

    const prompt = installPrompt;
    setIsVisible(false);
    setInstallPrompt(null);
    setIsInstalling(true);
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } finally {
      setIsInstalling(false);
    }
  };

  const dismissPrompt = () => {
    window.sessionStorage.setItem(DISMISS_KEY, "1");
    setIsVisible(false);
  };

  return (
    <aside className="pwa-install-prompt" role="dialog" aria-label="Install WasetTravel app" aria-live="polite">
      <div className="pwa-install-prompt__icon" aria-hidden="true">
        <img src="/icons/wasettravel-icon-3d-192.png" alt="" />
      </div>
      <div className="pwa-install-prompt__copy">
        <strong>{isIOS ? "Add WasetTravel to Home Screen" : "Install WasetTravel"}</strong>
        <span>
          {isIOS
            ? "Open the share menu and choose Add to Home Screen."
            : canInstall
            ? "Book Egypt journeys faster from your home screen."
            : isAndroid
            ? "Open Chrome's menu and choose Install app."
            : "Install this travel experience on your device."}
        </span>
      </div>
      {showInstallButton ? (
        <button
          type="button"
          className="pwa-install-prompt__install"
          onClick={installApp}
          disabled={isInstalling}
          aria-label={isIOS ? "Add WasetTravel to Home Screen" : "Install app"}
        >
          {isIOS ? "Add to Home Screen" : isInstalling ? "Opening…" : "Install app"}
        </button>
      ) : null}
      <button type="button" className="pwa-install-prompt__dismiss" onClick={dismissPrompt} aria-label="Dismiss install prompt">
        <FaTimes aria-hidden="true" />
      </button>
    </aside>
  );
}
