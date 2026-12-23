"use client";

import { useEffect, useState } from "react";
import { FaDownload, FaTimes } from "react-icons/fa";

const DISMISS_KEY = "wasettravel-pwa-install-dismissed";

export default function PWARegistration() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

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

    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
      if (window.sessionStorage.getItem(DISMISS_KEY) !== "1") setIsVisible(true);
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

  if (!isVisible || !installPrompt) return null;

  const installApp = async () => {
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
    <aside className="pwa-install-prompt" role="dialog" aria-label="Install WasetTravel">
      <div className="pwa-install-prompt__icon" aria-hidden="true">
        <FaDownload />
      </div>
      <div className="pwa-install-prompt__copy">
        <strong>Install WasetTravel</strong>
        <span>Book Egypt journeys faster from your home screen.</span>
      </div>
      <button type="button" className="pwa-install-prompt__install" onClick={installApp}>
        Install
      </button>
      <button type="button" className="pwa-install-prompt__dismiss" onClick={dismissPrompt} aria-label="Dismiss install prompt">
        <FaTimes aria-hidden="true" />
      </button>
    </aside>
  );
}
