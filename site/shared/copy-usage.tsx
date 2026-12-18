import { useState } from "react";
import { Button, Icon } from "../../src";
import { useSiteCopy } from "../i18n";

export function CopyUsage({ code, label }: { code: string; label: string }) {
  const [message, setMessage] = useState("");
  const t = useSiteCopy().shell.usage;
  return (
    <div className="usage">
      <pre role="region" aria-label={t.code(label)}>
        <code>{code}</code>
      </pre>
      <Button
        variant="outline"
        aria-label={t.copy(label)}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setMessage(t.copied);
          } catch {
            setMessage(t.failed);
          }
        }}
      >
        <Icon name="copy" />
        {t.button}
      </Button>
      <span role="status">{message}</span>
    </div>
  );
}
