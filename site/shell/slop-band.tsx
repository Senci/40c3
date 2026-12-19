import { useState } from "react";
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
  // twice, so the ticker loops seamlessly at -50%
  const ticker = [...t.sealTicker, ...t.sealTicker];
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
        <div className="slop-ticker" aria-hidden="true">
          <div className="slop-track">
            {ticker.map((item, i) => (
              <span key={i}>{item}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
