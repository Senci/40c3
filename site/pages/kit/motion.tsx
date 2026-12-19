import { useState, type ReactNode } from "react";
import { Badge, Button, Icon, partLabel } from "../../../src";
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
import { useLang, useSiteCopy } from "../../i18n";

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
  const t = useSiteCopy().kit.motion;
  return (
    <article
      className="recipe-card motion-demo"
      data-demo={title}
      style={wide ? { gridColumn: "1 / -1" } : undefined}
    >
      <h3>{title}</h3>
      <p className="muted">{note}</p>
      <div style={{ marginBlock: "12px" }}>{children}</div>
      <CopyUsage code={code} label={t.usage(title)} />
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
  const lang = useLang();
  const t = useSiteCopy().kit.motion;
  return (
    <section aria-label={t.label}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
        </div>
        <Badge>{reduced ? t.reduced : t.loops}</Badge>
      </div>
      <p className="muted">
        {t.intro[0]} <code>label</code>
        {t.intro[1]}
      </p>
      <div className="hero-actions" style={{ marginBlock: "16px" }}>
        <Button
          variant="outline"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          <Icon name={paused ? "play" : "pause"} />
          {paused ? t.play : t.pause}
        </Button>
        <Button
          variant="outline"
          onClick={() => setSeed(Math.floor(Math.random() * 1e6))}
        >
          <Icon name="dices" />
          {t.newCrowd}
        </Button>
      </div>
      <div className="recipe-cards">
        <Demo
          wide
          title="CitizenCrowd"
          note={t.notes.CitizenCrowd}
          code={`<CitizenCrowd seed={${seed}} onSelect={(spec) => openGenerator(spec)} />`}
        >
          <CitizenCrowd
            seed={seed}
            paused={paused}
            label={t.crowdLabel}
            onSelect={(spec) => {
              setPicked(
                t.picked(
                  partLabel(spec.head, lang),
                  partLabel(spec.body, lang),
                ),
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
          note={t.notes.Blinkenlights}
          code={`<Blinkenlights pattern="${pattern}" text="40C3" cols={32} rows={9} />`}
        >
          <Blinkenlights pattern={pattern} paused={paused} />
          <div
            className="hero-actions"
            role="group"
            aria-label={t.patterns}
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
          note={t.notes.CircuitPulse}
          code={`<CircuitPulse pattern={0} height={120} duration={6} />`}
        >
          <CircuitPulse paused={paused} />
        </Demo>
        <Demo
          title="Chaospost"
          note={t.notes.Chaospost}
          code={`<Chaospost from="Saal 1" to="POC" size={36} />`}
        >
          <Chaospost from="Saal 1" to="POC" paused={paused} />
        </Demo>
        <Demo
          title="TypeLine"
          note={t.notes.TypeLine}
          code={`<TypeLine prompt="$" lines={["make congress", "mate --cold"]} />`}
        >
          <TypeLine paused={paused} />
        </Demo>
        <Demo
          title="Sparkles"
          note={t.notes.Sparkles}
          code={`<Sparkles count={18} size={28} />\n<div style={{ position: "relative" }}>\n  <Sparkles overlay />\n  …\n</div>`}
        >
          <Sparkles paused={paused} seed={seed} />
        </Demo>
      </div>
    </section>
  );
}
