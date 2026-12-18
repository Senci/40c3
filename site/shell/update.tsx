import { useEffect, useState } from "react";
import { Button } from "../../src";
import { useSiteCopy } from "../i18n";
import { applyUpdate } from "../pwa";

type Note = "update" | "offline" | "online" | null;

/**
 * One corner toast for the app's state: a new build waiting in the service
 * worker, losing the network, and getting it back.
 */
export function UpdateNotice() {
  const copy = useSiteCopy().shell.update;
  const [update, setUpdate] = useState(false);
  const [net, setNet] = useState<"offline" | "online" | null>(() =>
    typeof navigator !== "undefined" && navigator.onLine === false
      ? "offline"
      : null,
  );
  useEffect(() => {
    let timer = 0;
    const ready = () => setUpdate(true);
    const offline = () => {
      window.clearTimeout(timer);
      setNet("offline");
    };
    const online = () => {
      setNet("online");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setNet(null), 5000);
    };
    window.addEventListener("c40:update-ready", ready);
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("c40:update-ready", ready);
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
    };
  }, []);
  // an update waits politely while the network is gone
  const note: Note = net === "offline" ? "offline" : update ? "update" : net;
  return (
    <div className="update-notice" role="status" data-note={note ?? undefined}>
      {note === "update" && (
        <>
          <span>
            <b>{copy.updateTitle}</b> {copy.updateBody}
          </span>
          <Button onClick={applyUpdate}>{copy.reload}</Button>
          <Button variant="outline" onClick={() => setUpdate(false)}>
            {copy.later}
          </Button>
        </>
      )}
      {note === "offline" && (
        <span>
          <b>{copy.offlineTitle}</b> {copy.offlineBody}
        </span>
      )}
      {note === "online" && (
        <span>
          <b>{copy.onlineTitle}</b> {copy.onlineBody}
        </span>
      )}
    </div>
  );
}
