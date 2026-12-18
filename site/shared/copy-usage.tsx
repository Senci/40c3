import { useState } from "react";
import { Button, Icon } from "../../src";

export function CopyUsage({ code, label }: { code: string; label: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className="usage">
      <pre role="region" aria-label={`${label} code`}>
        <code>{code}</code>
      </pre>
      <Button
        variant="outline"
        aria-label={`Copy ${label}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setMessage("Copied to clipboard.");
          } catch {
            setMessage("Clipboard unavailable. Select the code above to copy.");
          }
        }}
      >
        <Icon name="copy" />
        Copy
      </Button>
      <span role="status">{message}</span>
    </div>
  );
}
