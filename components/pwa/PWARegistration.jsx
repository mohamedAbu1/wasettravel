"use client";

import { useEffect, useState } from "react";
import { FaChevronRight, FaHome, FaShareSquare, FaTimes } from "react-icons/fa";

const DISMISS_KEY = "wasettravel-pwa-install-dismissed";

export default function PWARegistration() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isSafari, setIsSafari] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const isStandalone = window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
    const userAgent = window.navigator.userAgent;
    const isIOSDevice = /iPad|iPhone|iPod/.test(userAgent) || (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
    const isAndroidDevice = /Android/i.test(userAgent);
    const isSafariBrowser = /Safari/i.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA/i.test(userAgent);
    const wasDismissed = window.sessionStorage.getItem(DISMISS_KEY) === "1";

    setIsIOS(isIOSDevice);
    setIsAndroid(isAndroidDevice);
    setIsSafari(isSafariBrowser);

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
      setShowIOSGuide(true);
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
        <strong>{isIOS ? "Install WasetTravel" : "Install WasetTravel"}</strong>
        <span>
          {isIOS
            ? "Share → Add to Home Screen"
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
          aria-label={isIOS ? "Open the iPhone share menu" : "Install app"}
        >
          {isIOS ? "Install" : isInstalling ? "Opening…" : "Install app"}
        </button>
      ) : null}
      <button type="button" className="pwa-install-prompt__dismiss" onClick={dismissPrompt} aria-label="Dismiss install prompt">
        <FaTimes aria-hidden="true" />
      </button>
      {isIOS && showIOSGuide ? (
        <div className="pwa-install-prompt__guide" role="status">
          <strong>Two quick taps</strong>
          <div className="pwa-install-prompt__steps" aria-label="iPhone installation steps">
            <div className="pwa-install-prompt__step">
              <span className="pwa-install-prompt__step-icon" aria-hidden="true"><FaShareSquare /></span>
              <span><small>1</small>Share</span>
            </div>
            <FaChevronRight className="pwa-install-prompt__step-arrow" aria-hidden="true" />
            <div className="pwa-install-prompt__step">
              <span className="pwa-install-prompt__step-icon" aria-hidden="true"><FaHome /></span>
              <span><small>2</small>Add to Home Screen</span>
            </div>
          </div>
          <span className="pwa-install-prompt__guide-note">If hidden: tap <em>Edit Actions</em>.</span>
        </div>
      ) : null}
    </aside>
  );
}
