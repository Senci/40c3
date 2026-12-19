import { useEffect, useRef, useState, type CSSProperties } from "react";
import sealUrl from "../../extras/ai-slop-seal/seal-simple-256.webp?url";
import { Icon } from "../../src";
import { useSiteCopy } from "../i18n";
import { aiDisclosure } from "./credit";
import "./slop-band.css";

const KEY = "c40-slop-band";
const isClosed = () => {
  try {
    return localStorage.getItem(KEY) === "closed";
  } catch {
    return false;
  }
};

/** px per second the ticker runs, whatever its length */
const SPEED = 60;

/**
 * An endless ticker without a gap: one lap = the measured width of one copy
 * of the items; enough copies to cover the strip plus one lap, and the track
 * shifts by exactly one lap (in px, not -50%), like the kit's CitizenCrowd.
 */
function Ticker({ items }: { items: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [lap, setLap] = useState(0);
  useEffect(() => {
    const el = ref.current;
    const lane = el?.querySelector<HTMLElement>(".slop-lane");
    if (!el || !lane || typeof ResizeObserver === "undefined") return;
    // the lane resizes when the webfont lands or the language changes.
    // Layout sizes, not getBoundingClientRect: the tape is tilted, and a
    // rotated box measures wider, so each lap would overshoot by a sliver.
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const size = entry.borderBoxSize?.[0]?.inlineSize ?? 0;
        if (entry.target === el) setWidth(size);
        else setLap(size);
      }
    });
    observer.observe(el);
    observer.observe(lane);
    return () => observer.disconnect();
  }, [items]);
  const copies = lap > 0 ? Math.max(2, Math.ceil(width / lap) + 1) : 2;
  const style = {
    "--slop-lap": `${lap.toFixed(2)}px`,
    "--slop-duration": `${Math.max(1, lap / SPEED).toFixed(2)}s`,
  } as CSSProperties;
  return (
    <div className="slop-ticker" aria-hidden="true" ref={ref}>
      <div className="slop-track" style={style}>
        {Array.from({ length: copies }, (_, copy) => (
          <div className="slop-lane" key={copy}>
            {items.map((item, i) => (
              <span key={i}>{item}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * The AI Slop Ultras band: a strip of pink tape slapped crooked under every
 * page's header. The seal stamps in, rays spin, sparkles blink, the claim
 * glitches and a ticker runs along the bottom (all still under reduced
 * motion). Links to the README's AI disclosure; closing is remembered
 * (localStorage `c40-slop-band`).
 */
export function SlopBand() {
  const t = useSiteCopy().shell;
  const [closed, setClosed] = useState(isClosed);
  if (closed) return null;
  const close = () => {
    try {
      localStorage.setItem(KEY, "closed");
    } catch {
      // storage blocked: closed for this visit only
    }
    setClosed(true);
    document.getElementById("main")?.focus(); // the button is gone: land focus
  };
  const [title, line] = t.seal;
  return (
    <div className="slop-stage">
      <div className="slop-band">
        <div className="slop-row">
          <a className="slop-claim" href={aiDisclosure}>
            <span className="slop-seal" aria-hidden="true">
              <span className="slop-rays" />
              <img src={sealUrl} alt="" width={256} height={256} />
              <span className="slop-spark s1">✦</span>
              <span className="slop-spark s2">✦</span>
              <span className="slop-spark s3">✦</span>
              <span className="slop-spark s4">✦</span>
            </span>
            <span className="slop-copy">
              <strong data-text={title}>{title}</strong>
              <span className="slop-line">
                {line}
                <Icon name="arrow-up-right" />
              </span>
            </span>
          </a>
          <span className="slop-stamp" aria-hidden="true">
            {t.sealStamp[0]}
            <br />
            {t.sealStamp[1]}
          </span>
          <button
            type="button"
            className="slop-close"
            aria-label={t.sealClose}
            onClick={close}
          >
            <Icon name="x" />
          </button>
        </div>
        <Ticker items={t.sealTicker} />
      </div>
    </div>
  );
}
