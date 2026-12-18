import { useState, type SyntheticEvent } from "react";
import { Icon, ShuffleCitizen, Tabs } from "../../../src";
import { replaceUrl, routeHref } from "../../router";
import { PageTitle } from "../../shell/page-title";
import type { Theme } from "../../theme";
import { Citizens } from "./citizens";
import { Components } from "./components";
import { Foundations } from "./foundations";
import { Gallery } from "./gallery";
import "./kit.css";

const sections = ["components", "citizens", "graphics", "foundations"];

/** Keep `#/kit/<section>` in the address bar, so a toolkit tab can be linked. */
function syncSection(event: SyntheticEvent) {
  const from =
    event.type === "click" ? (event.target as Element) : document.activeElement;
  const tab = from?.closest?.("[role='tab']");
  if (!tab || !event.currentTarget.contains(tab)) return;
  const id = sections.find((name) => tab.id.endsWith(`-tab-${name}`));
  if (id) replaceUrl(routeHref({ page: "kit", section: id }));
}

export default function KitPage({
  theme,
  section,
}: {
  theme: Theme;
  section?: string | undefined;
}) {
  // Read once: tab clicks rewrite the URL themselves, without remounting.
  const [initial] = useState(() =>
    section && sections.includes(section) ? section : "components",
  );
  return (
    <>
      <div className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="signal-dot" />
            40C3 / MODEL CITIZENS / COMMUNITY REACT KIT
          </p>
          <PageTitle>
            Difficult
            <br />
            to model.
          </PageTitle>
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
          {/* a new citizen on every visit; Shuffle rolls the reel again */}
          <ShuffleCitizen
            className="hero-shuffle"
            size={320}
            round
            animate
            alt="A random Model Citizen, new on every visit"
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
      {/* Tab clicks and arrow keys bubble here; the tabs themselves stay the kit's own. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        id="workspace"
        className="workspace"
        onClick={syncSection}
        onKeyUp={syncSection}
      >
        <Tabs
          label="Toolkit sections"
          defaultId={initial}
          items={[
            {
              id: "components",
              label: "Components",
              content: <Components />,
            },
            { id: "citizens", label: "Citizens", content: <Citizens /> },
            { id: "graphics", label: "Graphics", content: <Gallery /> },
            {
              id: "foundations",
              label: "Foundations",
              content: <Foundations theme={theme} />,
            },
          ]}
        />
      </div>
    </>
  );
}
