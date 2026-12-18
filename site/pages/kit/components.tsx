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
import { CopyUsage } from "../../shared/copy-usage";

export function Components() {
  const [paused, setPaused] = useState(false);
  const [callSign, setCallSign] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">01 / THE WORKING PARTS</p>
          <h2>A small kit. Real interfaces.</h2>
        </div>
        <span className="muted">Semantic first. Sharp by default.</span>
      </div>
      <div className="component-grid">
        <Panel className="monitor">
          <div className="panel-top">
            <h3>Assembly monitor</h3>
            <Badge tone="accent">Sample data</Badge>
          </div>
          <p className="muted">Fictional snapshot / 27 Dec, 14:32 CET</p>
          <div className="monitor-stats">
            <div>
              <strong>128</strong>
              <span>citizens online</span>
            </div>
            <div>
              <strong>06</strong>
              <span>open workbenches</span>
            </div>
          </div>
          <div className="activity">
            <div>
              <span>14:32</span>
              <span>Mesh gateway established</span>
              <Badge>OK</Badge>
            </div>
            <div>
              <span>14:31</span>
              <span>Workbench 06 ready</span>
              <Badge>OPEN</Badge>
            </div>
            <div>
              <span>14:29</span>
              <span>First contact received</span>
              <Badge>HELLO</Badge>
            </div>
          </div>
          <div className="monitor-bottom">
            <span role="status">
              {paused ? "Sample feed paused" : "Sample feed ready · no network"}
            </span>
            <IconButton
              variant="outline"
              icon={paused ? "play" : "pause"}
              label={paused ? "Resume sample feed" : "Pause sample feed"}
              onClick={() => setPaused(!paused)}
            />
          </div>
        </Panel>
        <Panel>
          <div className="panel-top">
            <h3>Make yourself unmodellable.</h3>
            <Icon name="terminal" />
          </div>
          <p className="muted">
            Bring your questions to the open hardware lab. No expertise
            required. Curiosity recommended.
          </p>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (!callSign.trim()) {
                setError("Enter a call sign.");
                setMessage("");
              } else {
                setError("");
                setMessage(`Seat reserved locally for ${callSign.trim()}.`);
              }
            }}
          >
            <FormControl
              label="Call sign"
              placeholder="citizen_000"
              hint="Demo only. Nothing leaves this browser."
              error={error}
              value={callSign}
              onChange={(event) => setCallSign(event.target.value)}
            />
            <Button type="submit">
              Reserve a seat
              <Icon name="arrow-up-right" />
            </Button>
            <p role="status">{message}</p>
          </form>
        </Panel>
      </div>
      <div className="recipe-grid">
        <div>
          <h3>Controls that mean what they say.</h3>
          <div className="button-row">
            <Button>
              Primary action
              <Icon name="arrow-up-right" />
            </Button>
            <Button variant="outline">Secondary</Button>
            <Button disabled>Unavailable</Button>
            <IconButton variant="outline" icon="check" label="Confirmed" />
          </div>
          <CopyUsage
            label="button usage"
            code={"<Button onClick={join}>Join assembly</Button>"}
          />
        </div>
        <div>
          <h3>One visual system. Two surfaces.</h3>
          <p className="muted">
            Jersey 10 headings. Hack body copy. Boxed accents, crisp rules, a
            deliberate grid. Not a generic dashboard wearing green.
          </p>
          <CopyUsage
            label="theme usage"
            code={'<main className="c40" data-theme="light">…</main>'}
          />
        </div>
      </div>
      <Pattern
        asset="Assets/Patterns/Pattern_Oscilloscope.svg"
        className="statement"
      >
        <p className="eyebrow">BUILT TO BE TAKEN APART</p>
        <h2>Question the interface.</h2>
        <p>Keep the useful parts. Change the rest.</p>
      </Pattern>
    </>
  );
}
