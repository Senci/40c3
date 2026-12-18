import { useEffect, useState } from "react";
import { Button } from "../../src";
import { applyUpdate } from "../pwa";

/** Offers a reload when the service worker has a newer version waiting. */
export function UpdateNotice() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const show = () => setReady(true);
    window.addEventListener("c40:update-ready", show);
    return () => window.removeEventListener("c40:update-ready", show);
  }, []);
  return (
    <div className="update-notice" role="status">
      {ready && (
        <>
          <span>A new version of this site is ready.</span>
          <Button onClick={applyUpdate}>Reload</Button>
        </>
      )}
    </div>
  );
}
