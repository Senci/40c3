import { useEffect, useState } from "react";
import { Button, Icon } from "../../src";

const copy = {
  label: "Install app",
  title: "Installs as an offline app. Towel not included.",
} as const;

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * "Install app" for browsers that fire `beforeinstallprompt` (Chromium). Hidden
 * everywhere else, and once the app is installed or the prompt was used.
 */
export function InstallButton() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  useEffect(() => {
    const offer = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const done = () => setPrompt(null);
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  if (!prompt) return null;
  return (
    <Button
      variant="outline"
      className="install-app"
      title={copy.title}
      onClick={() => {
        // a prompt can be shown once; the browser fires a fresh event if it allows another
        setPrompt(null);
        void prompt.prompt().catch(() => undefined);
      }}
    >
      <Icon name="download" />
      <span className="install-label">{copy.label}</span>
    </Button>
  );
}
