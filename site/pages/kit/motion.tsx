import { useState, type ReactNode } from "react";
import { Badge, Button, Icon } from "../../../src";
import {
  Blinkenlights,
  Chaospost,
  CircuitPulse,
  CitizenCrowd,
  Sparkles,
  TypeLine,
  useReducedMotion,
  type BlinkenPattern,
} from "../../../src";
import { CopyUsage } from "../../shared/copy-usage";
import { openInGenerator } from "../../shell/hero-citizen";

const patterns: readonly BlinkenPattern[] = [
  "text",
  "life",
  "heart",
  "twinkle",
];

function Demo({
  title,
  note,
  code,
  wide = false,
  children,
}: {
  title: string;
  note: string;
  code: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <article
      className="recipe-card motion-demo"
      style={wide ? { gridColumn: "1 / -1" } : undefined}
    >
      <h3>{title}</h3>
      <p className="muted">{note}</p>
      <div style={{ marginBlock: "12px" }}>{children}</div>
      <CopyUsage code={code} label={`${title} usage`} />
    </article>
  );
}

/** Kit section: every motion loop with usage and one pause/play switch. */
export function MotionSection() {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [seed, setSeed] = useState(40);
  const [pattern, setPattern] = useState<BlinkenPattern>("text");
  const [picked, setPicked] = useState("");
  return (
    <section aria-label="Motion loops">
      <div className="section-heading">
        <div>
          <p className="eyebrow">05 / MOTION</p>
          <h2>Things that blink.</h2>
        </div>
        <Badge>{reduced ? "Reduced motion: still frames" : "Loops"}</Badge>
      </div>
      <p className="muted">
        Seamless loops for the hacker crowd. Only transform and opacity move;
        every loop pauses off-screen, in hidden tabs and under reduced motion.
        Decorative unless you pass a <code>label</code>.
      </p>
      <div className="hero-actions" style={{ marginBlock: "16px" }}>
        <Button
          variant="outline"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          <Icon name={paused ? "play" : "pause"} />
          {paused ? "Play all loops" : "Pause all loops"}
        </Button>
        <Button
          variant="outline"
          onClick={() => setSeed(Math.floor(Math.random() * 1e6))}
        >
          <Icon name="dices" />
          New crowd
        </Button>
      </div>
      <div className="recipe-cards">
        <Demo
          wide
          title="CitizenCrowd"
          note="Generated citizens march past in step; now and then one hops or sways. With onSelect each is a button: hover or focus pauses the band."
          code={`<CitizenCrowd seed={${seed}} onSelect={(spec) => openGenerator(spec)} />`}
        >
          <CitizenCrowd
            seed={seed}
            paused={paused}
            label="A crowd of Model Citizens marching past"
            onSelect={(spec) => {
              setPicked(
                `Picked a citizen: ${spec.head.split("/").pop()} on ${spec.body.split("/").pop()}. Off to the workbench.`,
              );
              openInGenerator(spec);
            }}
          />
          <p className="muted" role="status">
            {picked}
          </p>
        </Demo>
        <Demo
          title="Blinkenlights"
          note="An LED wall after Project Blinkenlights: scroll text, Game of Life, Blinkenheart, twinkle."
          code={`<Blinkenlights pattern="${pattern}" text="40C3" cols={32} rows={9} />`}
        >
          <Blinkenlights pattern={pattern} paused={paused} />
          <div
            className="hero-actions"
            role="group"
            aria-label="Blinkenlights pattern"
            style={{ marginBlockStart: "8px", gap: "6px" }}
          >
            {patterns.map((p) => (
              <Button
                key={p}
                variant="outline"
                aria-pressed={pattern === p}
                onClick={() => setPattern(p)}
              >
                {p}
              </Button>
            ))}
          </div>
        </Demo>
        <Demo
          title="CircuitPulse"
          note="Data on the wire: light packets run along the official circuit pattern, used as a mask."
          code={`<CircuitPulse pattern={0} height={120} duration={6} />`}
        >
          <CircuitPulse paused={paused} />
        </Demo>
        <Demo
          title="Chaospost"
          note="Tube mail: the Chaospost capsule shoots from station to station, the receiver blinks, repeat."
          code={`<Chaospost from="Saal 1" to="POC" size={36} />`}
        >
          <Chaospost from="Saal 1" to="POC" paused={paused} />
        </Demo>
        <Demo
          title="TypeLine"
          note="A terminal that types, holds and erases rotating lines. Screen readers get all lines at once."
          code={`<TypeLine prompt="$" lines={["make congress", "mate --cold"]} />`}
        >
          <TypeLine paused={paused} />
        </Demo>
        <Demo
          title="Sparkles"
          note="Official Star sparks and badge-LED pixels twinkle in stepped frames; overlay mode sits behind content."
          code={`<Sparkles count={18} size={28} />\n<div style={{ position: "relative" }}>\n  <Sparkles overlay />\n  …\n</div>`}
        >
          <Sparkles paused={paused} seed={seed} />
        </Demo>
      </div>
    </section>
  );
}
