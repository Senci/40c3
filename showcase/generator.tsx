import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Artwork,
  Badge,
  Button,
  ChipGroup,
  Citizen,
  Icon,
  IconButton,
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
  randomCitizen,
  type CitizenPartName,
  type CitizenPattern,
  type CitizenSpec,
} from "../src";
import "../src/styles.css";
import { MadeAt, SourceCorner } from "./credit";
import "./showcase.css";
import "./generator.css";
import { exportCitizen } from "./citizen-export";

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

// The citizen lives in the URL hash, so a link is the save file.
function fromHash(): CitizenSpec {
  try {
    const raw = new URLSearchParams(window.location.hash.slice(1)).get("c");
    if (raw) return { ...defaultCitizen, ...JSON.parse(atob(raw)) };
  } catch {
    /* a broken link falls back to the default citizen */
  }
  return defaultCitizen;
}

function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark",
  );
  const [spec, setSpec] = useState<CitizenSpec>(fromHash);
  const [animate, setAnimate] = useState(true);
  const [round, setRound] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const set = (patch: Partial<CitizenSpec>) =>
    setSpec((s) => ({ ...s, ...patch }));
  useEffect(() => {
    history.replaceState(null, "", `#c=${btoa(JSON.stringify(spec))}`);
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
  const run = async (format: "svg" | "png" | "gif") => {
    setBusy(format);
    try {
      await exportCitizen(spec, format);
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="c40 app" data-theme={theme}>
      <a className="skip" href="#workbench">
        Skip to the workbench
      </a>
      <header className="site-header">
        <a className="wordmark" href="./index.html">
          <Artwork
            asset="Assets/Logos/40C3_Logo_0.svg"
            alt=""
            loading="eager"
          />
          <span>
            MODEL CITIZENS<span className="muted"> / CITIZEN GENERATOR</span>
          </span>
        </a>
        <nav className="header-actions" aria-label="Pages">
          <a className="header-link" href="./index.html">
            Interface kit
          </a>
          <a className="header-link" href="./desktop.html">
            Desktop theme
          </a>
          <IconButton
            variant="outline"
            icon={theme === "dark" ? "sun" : "moon"}
            label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          />
        </nav>
        <SourceCorner />
      </header>
      <main className="workspace">
        <div className="gen-intro">
          <p className="eyebrow">
            <span className="signal-dot" />
            40C3 / MODEL CITIZENS / CITIZEN GENERATOR
          </p>
          <h1>
            Model yourself.
            <br />
            Then break the model.
          </h1>
          <p className="hero-description">
            A model citizen is supposed to fit the form. Yours doesn&apos;t have
            to. Stack the official Citizen Creator parts, recolour them, put a
            horn on it, hide behind a sticker-covered laptop. Take it home as
            SVG, PNG or a looping GIF for your fediverse avatar. Everything runs
            in this tab; nothing is uploaded.
          </p>
        </div>

        <div className="gen-workbench" id="workbench">
          <figure className="gen-stage">
            <Citizen
              spec={spec}
              animate={animate}
              round={round}
              loading="eager"
              alt="Your citizen, as currently assembled"
            />
            <figcaption>
              <span className="fig">FIG. 01</span> your citizen{" "}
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
                <Button onClick={() => setSpec(randomCitizen())}>
                  Roll the dice
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSpec(defaultCitizen)}
                >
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
                GIF: 400 × 400, 40 frames, loops forever — the size Mastodon
                shows avatars at. The link in your address bar rebuilds this
                exact citizen.
              </p>
              <div className="button-row">
                {(["gif", "png", "svg"] as const).map((f) => (
                  <Button
                    key={f}
                    variant={f === "gif" ? "primary" : "outline"}
                    disabled={busy !== null}
                    onClick={() => run(f)}
                  >
                    {busy === f ? "Rendering…" : `Download ${f.toUpperCase()}`}
                  </Button>
                ))}
              </div>
              <Badge>
                {busy ? "rendering in your browser" : "nothing leaves this tab"}
              </Badge>
            </div>
          </Panel>
        </div>
      </main>
      <footer>
        <span>40C3 / MODEL CITIZENS</span>
        <p>
          Unofficial. Citizen parts, icons and patterns: 40C3 design team, CC0.
          Part placement follows sebastian-tschen&apos;s Citizen Creator (CC0).
          GIF encoding: gifenc (MIT). <MadeAt />
        </p>
        <a href="https://github.com/Senci/40c3">
          Source on GitHub
          <Icon name="arrow-up-right" />
        </a>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
