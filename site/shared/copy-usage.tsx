import { useEffect, useState } from "react";
import { Button, Icon } from "../../src";
import { useSiteCopy } from "../i18n";

/**
 * A code sample with a copy button. The `<pre>` is plain content (no landmark:
 * pages show dozens of these) and always English code, never translated. On
 * success the button itself turns into "Copied" for two seconds, and the live
 * region says so without moving the layout; a failure shows its help text.
 */
export function CopyUsage({ code, label }: { code: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const t = useSiteCopy().shell.usage;
  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <div className="usage">
      <pre lang="en" translate="no">
        <code>{code}</code>
      </pre>
      <Button
        variant="outline"
        aria-label={state === "copied" ? t.copiedName(label) : t.copy(label)}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setState("copied");
          } catch {
            setState("failed");
          }
        }}
      >
        <Icon name={state === "copied" ? "check" : "copy"} />
        {/* both words share one grid cell, so the button never changes width */}
        <span className="usage-swap">
          <span data-off={state === "copied" ? "" : undefined}>{t.button}</span>
          <span data-off={state === "copied" ? undefined : ""}>{t.done}</span>
        </span>
      </Button>
      <span
        role="status"
        className={state === "failed" ? "usage-failed" : "c40-visually-hidden"}
      >
        {state === "copied" ? t.copied : state === "failed" ? t.failed : ""}
      </span>
    </div>
  );
}
