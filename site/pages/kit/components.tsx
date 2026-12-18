import { useState } from "react";
import {
  Badge,
  Button,
  FormControl,
  Icon,
  IconButton,
  Panel,
  Pattern,
} from "../../../src";
import { useSiteCopy } from "../../i18n";
import { CopyUsage } from "../../shared/copy-usage";

export function Components() {
  const [paused, setPaused] = useState(false);
  const [callSign, setCallSign] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const t = useSiteCopy().kit.components;
  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
        </div>
        <span className="muted">{t.aside}</span>
      </div>
      <div className="component-grid">
        <Panel className="monitor">
          <div className="panel-top">
            <h3>{t.monitor}</h3>
            <Badge tone="accent">{t.sample}</Badge>
          </div>
          <p className="muted">{t.snapshot}</p>
          <div className="monitor-stats">
            <div>
              <strong>128</strong>
              <span>{t.online}</span>
            </div>
            <div>
              <strong>06</strong>
              <span>{t.workbenches}</span>
            </div>
          </div>
          <div className="activity">
            {["14:32", "14:31", "14:29"].map((time, i) => (
              <div key={time}>
                <span>{time}</span>
                <span>{t.activity[i]?.[0]}</span>
                <Badge>{t.activity[i]?.[1]}</Badge>
              </div>
            ))}
          </div>
          <div className="monitor-bottom">
            <span role="status">{paused ? t.feedPaused : t.feedReady}</span>
            <IconButton
              variant="outline"
              icon={paused ? "play" : "pause"}
              label={paused ? t.resume : t.pause}
              onClick={() => setPaused(!paused)}
            />
          </div>
        </Panel>
        <Panel>
          <div className="panel-top">
            <h3>{t.formTitle}</h3>
            <Icon name="terminal" />
          </div>
          <p className="muted">{t.formBody}</p>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (!callSign.trim()) {
                setError(t.callSignError);
                setMessage("");
              } else {
                setError("");
                setMessage(t.reserved(callSign.trim()));
              }
            }}
          >
            <FormControl
              label={t.callSign}
              placeholder="citizen_000"
              hint={t.callSignHint}
              error={error}
              value={callSign}
              onChange={(event) => setCallSign(event.target.value)}
            />
            <Button type="submit">
              {t.reserve}
              <Icon name="arrow-up-right" />
            </Button>
            <p role="status">{message}</p>
          </form>
        </Panel>
      </div>
      <div className="recipe-grid">
        <div>
          <h3>{t.controlsTitle}</h3>
          <div className="button-row">
            <Button>
              {t.primary}
              <Icon name="arrow-up-right" />
            </Button>
            <Button variant="outline">{t.secondary}</Button>
            <Button disabled>{t.unavailable}</Button>
            <IconButton variant="outline" icon="check" label={t.confirmed} />
          </div>
          <CopyUsage
            label={t.buttonUsage}
            code={"<Button onClick={join}>Join assembly</Button>"}
          />
        </div>
        <div>
          <h3>{t.systemTitle}</h3>
          <p className="muted">{t.systemBody}</p>
          <CopyUsage
            label={t.themeUsage}
            code={'<main className="c40" data-theme="light">…</main>'}
          />
        </div>
      </div>
      <Pattern
        asset="Assets/Patterns/Pattern_Oscilloscope.svg"
        className="statement"
      >
        <p className="eyebrow">{t.statementEyebrow}</p>
        <h2>{t.statementTitle}</h2>
        <p>{t.statementBody}</p>
      </Pattern>
    </>
  );
}
