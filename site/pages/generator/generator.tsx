import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  ChipGroup,
  Citizen,
  Icon,
  Panel,
  Stepper,
  Swatches,
  Toggle,
  citizenOptions,
  citizenPatterns,
  citizenSlots,
  defaultCitizen,
  palette,
  partLabel,
  shuffleCitizen,
  useShuffle,
  type CitizenPartName,
  type CitizenPattern,
  type CitizenSpec,
} from "../../../src";
import { replaceUrl } from "../../router";
import { PageTitle } from "../../shell/page-title";
import type { ExportFormat } from "./export";
import { specFromUrl, urlWithSpec } from "./spec-url";
import "./generator.css";

const NONE = "none";
const options = (folder: string) =>
  citizenOptions(folder).map((value) => ({ value, label: partLabel(value) }));
const patternOptions = [
  { value: NONE, label: "No pattern" },
  ...citizenPatterns.map((value, i) => ({ value, label: `Circuit ${i}` })),
];
const backgrounds = [
  { id: "∅", name: "Transparent", hex: "transparent" },
  ...palette,
];
const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

// Survives a trip to another tab and back within this visit; a fresh load
// without `?c=` starts from a brand-new random citizen.
let remembered: CitizenSpec | null = null;

export default function GeneratorPage() {
  const [spec, setSpec] = useState<CitizenSpec>(
    () => specFromUrl() ?? remembered ?? shuffleCitizen(),
  );
  const [animate, setAnimate] = useState(true);
  const [round, setRound] = useState(true);
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const [status, setStatus] = useState("");
  const set = (patch: Partial<CitizenSpec>) =>
    setSpec((s) => ({ ...s, ...patch }));
  // "Roll the dice": the kit's slot-machine reel plays on the big preview.
  const reel = useShuffle((next) => {
    setSpec(next);
    setStatus("New citizen rolled.");
  });
  const rolling = reel.phase === "loading" || reel.phase === "spin";

  // Debounced: steppers and swatches can fire many edits per second.
  useEffect(() => {
    remembered = spec;
    const timer = window.setTimeout(() => {
      const next = urlWithSpec(spec);
      if (next !== window.location.href) replaceUrl(next);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [spec]);

  const slotOptions = useMemo(
    () =>
      Object.fromEntries(
        citizenSlots.map((slot) => [
          slot.id,
          [
            ...(slot.optional ? [{ value: NONE, label: "None" }] : []),
            ...options(slot.folder),
          ],
        ]),
      ),
    [],
  );
  const run = async (format: ExportFormat) => {
    const label = format.toUpperCase();
    setBusy(format);
    setStatus(`Rendering the ${label} in your browser…`);
    try {
      // gifenc and the canvas code load on the first download, not with the page
      const { exportCitizen } = await import("./export");
      const saved = await exportCitizen(spec, format, { round });
      setStatus(`${label} saved: ${saved.file} (${kb(saved.bytes)}).`);
    } catch (error) {
      setStatus(
        `${label} export failed: ${error instanceof Error ? error.message : "unknown error"}.`,
      );
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="workspace">
      <div className="gen-intro">
        <p className="eyebrow">
          <span className="signal-dot" />
          40C3 / MODEL CITIZENS / CITIZEN GENERATOR
        </p>
        <PageTitle>
          Model yourself.
          <br />
          Then break the model.
        </PageTitle>
        <p className="hero-description">
          A model citizen is supposed to fit the form. Yours doesn&apos;t have
          to. Stack the official Citizen Creator parts, recolour them, put a
          horn on it, hide behind a sticker-covered laptop. Take it home as SVG,
          PNG or a looping GIF for your fediverse avatar. Everything runs in
          this tab; nothing is uploaded.
        </p>
      </div>

      <div className="gen-workbench" id="workbench">
        <figure className="gen-stage">
          <div className="c40-shuffle gen-reel" data-phase={reel.phase}>
            <div
              className={`c40-shuffle-stage c40-shuffle-stage--${reel.frame % 2 ? "a" : "b"}`}
            >
              <Citizen
                spec={reel.spec ?? spec}
                animate={animate && reel.phase === "idle"}
                round={round}
                loading="eager"
                alt="Your citizen, as currently assembled"
                {...(reel.sources ? { sources: reel.sources } : {})}
              />
            </div>
          </div>
          <figcaption>
            <span className="gen-fig">
              <span className="fig">FIG. 01</span> your citizen
            </span>
            <span className="gen-thumbs" aria-hidden="true">
              <Citizen
                spec={spec}
                round
                loading="eager"
                alt=""
                width={96}
                height={96}
              />
              <Citizen
                spec={spec}
                round
                loading="eager"
                alt=""
                width={40}
                height={40}
              />
            </span>
          </figcaption>
          <div className="gen-stage-toggles">
            <Toggle label="Animate" checked={animate} onChange={setAnimate} />
            <Toggle label="Round crop" checked={round} onChange={setRound} />
          </div>
        </figure>

        <Panel className="gen-controls" aria-labelledby="parts-title">
          <div className="gen-group">
            <h2 id="parts-title">Parts</h2>
            <div className="button-row">
              <Button
                className="gen-roll"
                aria-busy={rolling || undefined}
                onClick={reel.shuffle}
              >
                <span className="c40-shuffle-dice" aria-hidden="true">
                  <Icon name="dices" />
                </span>
                Roll the dice
              </Button>
              <Button variant="outline" onClick={() => setSpec(defaultCitizen)}>
                Back to the unicorn
              </Button>
            </div>
            <div className="gen-steppers">
              {citizenSlots.map((slot) => (
                <Stepper
                  key={slot.id}
                  label={slot.label}
                  options={slotOptions[slot.id] ?? []}
                  value={spec[slot.id] ?? NONE}
                  onChange={(v) =>
                    set({
                      [slot.id]: v === NONE ? null : (v as CitizenPartName),
                    })
                  }
                />
              ))}
            </div>
            <ChipGroup
              label="Head deco"
              options={options("Deco_Head")}
              value={spec.decoHead ?? []}
              onChange={(v) => set({ decoHead: v as CitizenPartName[] })}
            />
            <ChipGroup
              label="Body deco"
              options={options("Deco_Body")}
              value={spec.decoBody ?? []}
              onChange={(v) => set({ decoBody: v as CitizenPartName[] })}
            />
          </div>

          <div className="gen-group">
            <h2>Colours</h2>
            <Swatches
              label="Skin (replaces the primary green)"
              value={spec.main ?? "#75b54b"}
              onChange={(main) => set({ main })}
            />
            <Swatches
              label="Accent (eyes, horns, highlights)"
              value={spec.accent ?? "#dfeed5"}
              onChange={(accent) => set({ accent })}
            />
            <Swatches
              label="Background"
              colors={backgrounds}
              value={spec.background ?? "transparent"}
              onChange={(bg) =>
                set({ background: bg === "transparent" ? null : bg })
              }
            />
          </div>

          <div className="gen-group">
            <h2>Props</h2>
            <Stepper
              label="Pattern"
              options={patternOptions}
              value={spec.pattern ?? NONE}
              onChange={(v) =>
                set({ pattern: v === NONE ? null : (v as CitizenPattern) })
              }
            />
            {spec.pattern && (
              <Swatches
                label="Pattern colour"
                value={spec.patternColor ?? spec.main ?? "#75b54b"}
                onChange={(patternColor) => set({ patternColor })}
              />
            )}
            <div className="gen-toggles">
              <Toggle
                label="Laptop with stickers"
                checked={!!spec.laptop}
                onChange={(on) => set({ laptop: on ? "#031202" : null })}
              />
              <Toggle
                label="Sparkles"
                checked={!!spec.sparkles}
                onChange={(sparkles) => set({ sparkles })}
              />
            </div>
          </div>

          <div className="gen-group">
            <h2>Take it home</h2>
            <p className="muted">
              GIF: 400 × 400, 40 frames, loops forever — the size Mastodon shows
              avatars at. PNG: 1024 × 1024. The link in your address bar
              rebuilds this exact citizen.
            </p>
            <p className="gen-note" id="round-note">
              {round
                ? "Round crop is on: SVG and PNG get transparent corners. The GIF stays square; Mastodon rounds it for you."
                : "Round crop is off: every download is square."}
            </p>
            <div className="button-row">
              {(["gif", "png", "svg"] as const).map((f) => (
                <Button
                  key={f}
                  variant={f === "gif" ? "primary" : "outline"}
                  disabled={busy !== null}
                  aria-describedby="round-note"
                  onClick={() => run(f)}
                >
                  {busy === f ? "Rendering…" : `Download ${f.toUpperCase()}`}
                </Button>
              ))}
            </div>
            <Badge>
              {busy ? "rendering in your browser" : "nothing leaves this tab"}
            </Badge>
            <p className="gen-status" role="status">
              {status}
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
