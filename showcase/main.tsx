import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button,
  IconButton,
  Icon,
  Panel,
  Badge,
  Tabs,
  FormControl,
  Artwork,
  Banner,
  Pattern,
  artwork,
  iconNames,
  type AssetName,
} from "../src";
import "../src/styles.css";
import "./showcase.css";

function CopyUsage({ code, label }: { code: string; label: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className="usage">
      <pre role="region" aria-label={`${label} code`}>
        <code>{code}</code>
      </pre>
      <Button
        variant="outline"
        aria-label={`Copy ${label}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setMessage("Copied to clipboard.");
          } catch {
            setMessage("Clipboard unavailable. Select the code above to copy.");
          }
        }}
      >
        <Icon name="copy" />
        Copy
      </Button>
      <span role="status">{message}</span>
    </div>
  );
}
function Gallery() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [preview, setPreview] = useState<"dark" | "pale">("dark");
  const names = Object.keys(artwork) as AssetName[];
  const filtered = names.filter(
    (name) =>
      name.toLowerCase().includes(query.toLowerCase()) &&
      (category === "All" ||
        (category === "Banners"
          ? name.startsWith("Webbanner")
          : name.includes(`/${category}/`))),
  );
  return (
    <section aria-label="Official graphic gallery">
      <div className="section-heading">
        <div>
          <p className="eyebrow">02 / VISUAL VOCABULARY</p>
          <h2>Citizens, not stock art.</h2>
        </div>
        <Badge>Official assets · CC0</Badge>
      </div>
      <p className="muted">
        Unmodified source artwork from the Congress design package. Community
        interface glyphs are a separate Lucide subset, not official Congress
        icons.
      </p>
      <div className="gallery-tools">
        <FormControl
          label="Search graphics"
          placeholder="Try bip, Fairydust or Pattern…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <label className="select-label">
          Collection
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {[
              "All",
              "Citizens",
              "Boxes",
              "Patterns",
              "Icons_Deco",
              "Logos",
              "Banners",
            ].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="gallery-preview-control">
        <Button
          variant="outline"
          onClick={() => setPreview(preview === "dark" ? "pale" : "dark")}
        >
          Preview on {preview === "dark" ? "pale" : "dark"}
        </Button>
        <span className="muted">
          Switch surfaces to inspect dark or pale artwork.
        </span>
      </div>
      <p role="status">
        {filtered.length} {filtered.length === 1 ? "graphic" : "graphics"}
      </p>
      <div className="gallery-grid">
        {filtered.map((asset) => {
          const name = asset.split("/").pop()!.replace(".svg", "");
          return (
            <article className="graphic-card" key={asset}>
              <div className="graphic-preview" data-surface={preview}>
                <Artwork asset={asset} alt={name} />
              </div>
              <div className="graphic-meta">
                <h3>{name}</h3>
                <span>{asset.split("/")[1] ?? "Banner"} / CC0</span>
                <CopyUsage
                  label={`usage for ${name}`}
                  code={`<Artwork asset="${asset}" alt="${name}" />`}
                />
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <p>No graphics match. Try another name or collection.</p>
      )}
    </section>
  );
}
function Components() {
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
function Foundations({ theme }: { theme: "dark" | "light" }) {
  return (
    <section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">03 / FOUNDATIONS</p>
          <h2>A terminal. With personality.</h2>
        </div>
        <Badge>Guide v1.4</Badge>
      </div>
      <div className="foundation-grid">
        <Panel>
          <h3>Type with a point of view</h3>
          <p className="type-specimen">Model Citizens</p>
          <p>Hack Regular / Aa Bb 0123456789</p>
          <p>
            <strong>
              <u>Hack Bold / labels and subheadings</u>
            </strong>
          </p>
          <p className="muted">
            Local WOFF2 only. Jersey 10 for headings; Hack for readable,
            left-aligned text. The guide suggests .025em tracking and boxed
            headings.
          </p>
        </Panel>
        <Panel>
          <h3>Color is a signal, not a shortcut.</h3>
          <div className="swatches">
            {[
              ["B", "#031202"],
              ["A", "#DFEED5"],
              ["0", "#75B54B"],
              ["4", "#EB5D9D"],
              ["7", "#FAB93E"],
            ].map(([label, color]) => (
              <div key={label}>
                <span style={{ background: color }} />
                <code>
                  {label} / {color}
                </code>
              </div>
            ))}
          </div>
          <p className="muted">
            A/B text pairs reverse in light mode. Green actions keep dark text
            in both themes. States always have a written label.
          </p>
        </Panel>
      </div>
      <h3>Community UI glyphs / Lucide via Iconify</h3>
      <div className="button-row">
        {iconNames.map((name) => (
          <span className="c40-badge" key={name}>
            <Icon name={name} />
            {name}
          </span>
        ))}
      </div>
      <CopyUsage
        label="icon usage"
        code={'<Icon name="terminal" label="Terminal" />'}
      />
      <p className="muted">
        Offline subset from @iconify-json/lucide 1.2.166. ISC / Feather-derived
        MIT; see distributed licenses. Official Icons_Deco assets belong in the
        Graphics collection, not this set.
      </p>
      <h3>Official announcement banner</h3>
      <Banner theme={theme} alt="40C3 Model Citizens official announcement" />
      <CopyUsage
        label="banner usage"
        code={'<Banner theme="light" alt="40C3 Model Citizens" />'}
      />
      <p className="muted">
        PDF physical pages 3–4: type / sRGB. Pages 9–11: interfaces /
        accessibility. Pages 12–17: citizens, styling, patterns, decorations and
        logos. These components are community work, not endorsed by CCC.
      </p>
    </section>
  );
}
function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark",
  );
  return (
    <div className="c40 app" data-theme={theme}>
      <a className="skip" href="#workspace">
        Skip to toolkit
      </a>
      <header className="site-header">
        <a className="wordmark" href="#top">
          <Artwork
            asset="Assets/Logos/40C3_Logo_0.svg"
            alt=""
            loading="eager"
          />
          <span>
            MODEL CITIZENS<span className="muted"> / INTERFACE KIT</span>
          </span>
        </a>
        <div className="header-actions">
          <span className="version">COMMUNITY EDITION / 0.1</span>
          <IconButton
            variant="outline"
            icon={theme === "dark" ? "sun" : "moon"}
            label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          />
        </div>
      </header>
      <main id="top">
        <div className="hero">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="signal-dot" />
              40C3 / MODEL CITIZENS / COMMUNITY REACT KIT
            </p>
            <h1>
              Difficult
              <br />
              to model.
            </h1>
            <p className="hero-description">
              Interfaces for people who question systems.
              <br />A toolkit for building your corner of Congress.
            </p>
            <div className="hero-actions">
              <a className="c40-button c40-button--primary" href="#workspace">
                Explore the toolkit
                <Icon name="arrow-up-right" />
              </a>
              <span className="muted">
                Local assets.
                <br />
                Zero runtime requests outside your host.
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-coordinate">FIG. 01 / A GOOD CITIZEN?</div>
            <Artwork
              asset="Assets/Citizens/bep.svg"
              alt="bep, a geometric Model Citizen"
              loading="eager"
            />
            <span className="art-tag">REFUSE THE DEFAULT.</span>
            <span className="art-cross" aria-hidden="true">
              +
            </span>
          </div>
        </div>
        <div className="spec-strip">
          <span>
            <b>01</b> REACT + TYPESCRIPT
          </span>
          <span>
            <b>02</b> OFFICIAL GRAPHICS
          </span>
          <span>
            <b>03</b> KEYBOARD FIRST
          </span>
          <span>
            <b>04</b> LIGHT ↔ DARK
          </span>
        </div>
        <div id="workspace" className="workspace">
          <Tabs
            label="Toolkit sections"
            items={[
              {
                id: "components",
                label: "Components",
                content: <Components />,
              },
              { id: "graphics", label: "Graphics", content: <Gallery /> },
              {
                id: "foundations",
                label: "Foundations",
                content: <Foundations theme={theme} />,
              },
            ]}
          />
        </div>
      </main>
      <footer>
        <span>40C3 / MODEL CITIZENS</span>
        <p>
          Independent community kit. Official artwork CC0; fonts and Lucide
          glyphs retain their own licenses.
        </p>
        <a href="./example.html">
          Standalone CSS example
          <Icon name="arrow-up-right" />
        </a>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
