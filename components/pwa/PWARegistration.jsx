"use client";

import { useEffect, useState } from "react";
import { FaDownload, FaTimes } from "react-icons/fa";

const DISMISS_KEY = "wasettravel-pwa-install-dismissed";

export default function PWARegistration() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const registerServiceWorker = () => {
      if (!("serviceWorker" in navigator)) return;
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // PWA support is progressive; a registration failure must not affect browsing.
      });
    };

    if (document.readyState === "complete") registerServiceWorker();
    else window.addEventListener("load", registerServiceWorker, { once: true });

    const isStandalone = window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
    if (!isStandalone && window.sessionStorage.getItem(DISMISS_KEY) !== "1") setIsVisible(true);

    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setIsVisible(false);
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("load", registerServiceWorker);
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (!isVisible) return null;

  const installApp = async () => {
    if (!installPrompt) {
      setShowInstructions(true);
      return;
    }

    const prompt = installPrompt;
    setIsVisible(false);
    setInstallPrompt(null);
    await prompt.prompt();
    await prompt.userChoice;
  };

  const dismissPrompt = () => {
    window.sessionStorage.setItem(DISMISS_KEY, "1");
    setIsVisible(false);
  };

  return (
    <aside className="pwa-install-prompt" role="dialog" aria-label="Install WasetTravel app" aria-live="polite">
      <div className="pwa-install-prompt__icon" aria-hidden="true">
        <FaDownload />
      </div>
      <div className="pwa-install-prompt__copy">
        <strong>{installPrompt ? "Install WasetTravel" : "Install the WasetTravel app"}</strong>
        <span>Book Egypt journeys faster from your home screen.</span>
      </div>
      <button type="button" className="pwa-install-prompt__install" onClick={installApp} aria-label="Install app">
        Install app
      </button>
      <button type="button" className="pwa-install-prompt__dismiss" onClick={dismissPrompt} aria-label="Dismiss install prompt">
        <FaTimes aria-hidden="true" />
      </button>
      {showInstructions ? (
        <div className="pwa-install-prompt__instructions">
          <strong>How to add it</strong>
          <span>Android: open the browser menu and choose “Install app” or “Add to Home screen”.</span>
          <span>iPhone: in Safari, tap Share, then “Add to Home Screen”.</span>
        </div>
      ) : null}
    </aside>
  );
}
