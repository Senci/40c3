import {
  lazy,
  Suspense,
  useEffect,
  useState,
  type ComponentType,
  type SyntheticEvent,
} from "react";
import { Badge, Blinkenlights, Chaospost, Icon, Tabs } from "../../../src";
import { useSiteCopy } from "../../i18n";
import { replaceUrl, routeHref, useHash } from "../../router";
import { MotionSlot } from "../../shell/motion-slot";
import { HeroCitizen } from "../../shell/hero-citizen";
import { PageTitle } from "../../shell/page-title";
import { PageLoading } from "../../shell/loading";
import type { Theme } from "../../theme";
import { CopyUsage } from "../../shared/copy-usage";
import { Citizens } from "./citizens";
import { Catalogue } from "./catalogue";
import { Foundations } from "./foundations";
import { Gallery } from "./gallery";
import { Inputs } from "./inputs";
import { claimHash, followKitHash, parseKitHash } from "./landing";
import "./kit.css";

// The Motion tab appears once site/pages/kit/motion.tsx (MotionSection) exists;
// the glob is empty before that, so the build never breaks on a missing file.
const motionModule = import.meta.glob<{ MotionSection: ComponentType }>(
  "./motion.tsx",
)["./motion.tsx"];
const Motion = motionModule
  ? lazy(() => motionModule().then((m) => ({ default: m.MotionSection })))
  : null;

const sections = [
  "components",
  "inputs",
  ...(Motion ? ["motion"] : []),
  "citizens",
  "graphics",
  "foundations",
];

/**
 * Keep `#/kit/<section>` in the address bar, so a toolkit tab can be linked. A
 * deeper link into the same tab (`#/kit/inputs/Slider`) stays as it is.
 */
function syncSection(event: SyntheticEvent) {
  const from =
    event.type === "click" ? (event.target as Element) : document.activeElement;
  const tab = from?.closest?.("[role='tab']");
  if (!tab || !event.currentTarget.contains(tab)) return;
  const id = sections.find((name) => tab.id.endsWith(`-tab-${name}`));
  if (!id || parseKitHash(window.location.hash)?.tab === id) return;
  replaceUrl(routeHref({ page: "kit", section: id }));
  // the tab is already where the user is: the new hash must not land again
  claimHash(window.location.hash);
}

/** 25 May: Towel Day. */
const isTowelDay = (now = new Date()) =>
  now.getMonth() === 4 && now.getDate() === 25;

type StepId = "pack" | "add" | "use";
const steps: { n: string; id: StepId; code: string }[] = [
  {
    n: "01",
    id: "pack",
    code: "bun run build && bun pm pack --destination .local",
  },
  {
    n: "02",
    id: "add",
    code: "bun add /path/to/40c3/.local/40c3-react-0.1.0.tgz",
  },
  {
    n: "03",
    id: "use",
    code: `import "@40c3/react/styles.css";
import { Button, Slider } from "@40c3/react";

<main className="c40" data-theme="dark">
  <Button>Don't panic</Button>
</main>`,
  },
];

export default function KitPage({
  theme,
  section,
}: {
  theme: Theme;
  section?: string | undefined;
}) {
  // The first tab comes from the URL; later route changes (Back/Forward, typed
  // hashes, deep links) select their tab and land on their target below.
  const [initial] = useState(() =>
    section && sections.includes(section) ? section : "components",
  );
  const hash = useHash();
  useEffect(() => {
    if (claimHash(hash)) followKitHash(hash);
  }, [hash]);
  const [towel] = useState(() => isTowelDay());
  const copy = useSiteCopy().kit;
  return (
    <>
      <div className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="signal-dot" />
            {copy.eyebrow}
          </p>
          <PageTitle>
            {copy.title[0]}
            <br />
            {copy.title[1]}
          </PageTitle>
          <p className="hero-description">
            {copy.description}
            <br />
            {copy.tagline}
          </p>
          <div className="hero-actions">
            <a className="c40-button c40-button--primary" href="#install">
              {copy.getKit}
              <Icon name="download" />
            </a>
            <a className="c40-button c40-button--outline" href="#workspace">
              {copy.browse}
              <Icon name="arrow-up-right" />
            </a>
          </div>
          <p className="muted hero-note">{copy.note}</p>
        </div>
        <div className="hero-art">
          <div className="art-coordinate">{copy.fig}</div>
          <MotionSlot name="hero-lights">
            {({ paused }) => (
              <Blinkenlights
                pattern="text"
                text="40C3"
                cols={32}
                rows={7}
                cell={6}
                paused={paused}
              />
            )}
          </MotionSlot>
          {/* a new citizen on every visit; Shuffle rolls the reel again */}
          <HeroCitizen />
          <span className="art-tag">{copy.tag}</span>
          {towel && (
            <Badge className="towel-badge" tone="accent">
              {copy.towel}
            </Badge>
          )}
          <span className="art-cross" aria-hidden="true">
            +
          </span>
        </div>
      </div>
      <div className="spec-strip">
        {copy.spec.map((item, i) => (
          <span key={item}>
            <b>{String(i + 1).padStart(2, "0")}</b> {item}
          </span>
        ))}
      </div>
      <section
        id="install"
        className="kit-install"
        aria-labelledby="install-title"
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">{copy.installEyebrow}</p>
            <h2 id="install-title">{copy.installTitle}</h2>
          </div>
          <Badge>@40c3/react 0.1.0</Badge>
        </div>
        <ol className="install-steps">
          {steps.map((step) => (
            <li key={step.n}>
              <h3>
                <span className="fig">{step.n}</span>
                {copy.steps[step.id][0]}
              </h3>
              <p className="muted">{copy.steps[step.id][1]}</p>
              <CopyUsage label={copy.stepLabels[step.id]} code={step.code} />
            </li>
          ))}
        </ol>
      </section>
      <MotionSlot name="chaospost">
        {({ paused }) => <Chaospost paused={paused} />}
      </MotionSlot>
      {/* Tab clicks and arrow keys bubble here; the tabs themselves stay the kit's own. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        id="workspace"
        className="workspace"
        onClick={syncSection}
        onKeyUp={syncSection}
      >
        <Tabs
          label={copy.tabsLabel}
          defaultId={initial}
          items={[
            {
              id: "components",
              label: copy.tabs.components,
              content: <Catalogue />,
            },
            { id: "inputs", label: copy.tabs.inputs, content: <Inputs /> },
            ...(Motion
              ? [
                  {
                    id: "motion",
                    label: copy.tabs.motion,
                    content: (
                      <Suspense fallback={<PageLoading />}>
                        <Motion />
                      </Suspense>
                    ),
                  },
                ]
              : []),
            {
              id: "citizens",
              label: copy.tabs.citizens,
              content: <Citizens />,
            },
            { id: "graphics", label: copy.tabs.graphics, content: <Gallery /> },
            {
              id: "foundations",
              label: copy.tabs.foundations,
              content: <Foundations theme={theme} />,
            },
          ]}
        />
      </div>
    </>
  );
}
