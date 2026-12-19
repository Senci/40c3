import { useState } from "react";
import {
  Badge,
  Button,
  ChipGroup,
  Citizen,
  Kbd,
  Lightbox,
  Panel,
  Stepper,
  Swatches,
  Toggle,
  Toolbar,
  artwork,
  citizenOptions,
  defaultCitizen,
  partLabel,
  useLightbox,
  type AssetName,
  type CitizenPartName,
  type CitizenSpec,
} from "../../../src";
import { onAppLink } from "../../shell/header";
import { useLang, useSiteCopy } from "../../i18n";
import { CopyUsage } from "../../shared/copy-usage";

const officialCitizens = (Object.keys(artwork) as AssetName[])
  .filter((asset) => asset.includes("/Citizens/"))
  .map((asset) => {
    const name = asset.split("/").pop()!.replace(".svg", "");
    return { src: artwork[asset], name, title: name };
  });
export function Citizens() {
  const t = useSiteCopy().kit.citizens;
  const items = officialCitizens.map(({ src, name, title }) => ({
    src,
    title,
    alt: t.officialAlt(name),
  }));
  const [spec, setSpec] = useState<CitizenSpec>(defaultCitizen);
  const [animate, setAnimate] = useState(false);
  const viewer = useLightbox(officialCitizens.length);
  const set = (patch: Partial<CitizenSpec>) =>
    setSpec((s) => ({ ...s, ...patch }));
  const lang = useLang();
  const heads = citizenOptions("Head").map((value) => ({
    value,
    label: partLabel(value, lang),
  }));
  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
        </div>
        <Badge>{t.badge}</Badge>
      </div>
      <p className="muted">
        <code>Citizen</code> {t.intro[0]}{" "}
        <a href="./#/generator" onClick={onAppLink}>
          {t.intro[1]}
        </a>
        {t.intro[2]}
      </p>
      {/* data-demo: catalogue deep dives land here (#/kit/citizens/Stepper) */}
      <div className="component-grid">
        <Panel data-demo="Citizen">
          <Citizen spec={spec} animate={animate} round alt={t.demoAlt} />
          <CopyUsage
            label={t.citizenUsage}
            code={
              '<Citizen spec={defaultCitizen} animate round alt="My citizen" />'
            }
          />
        </Panel>
        <Panel
          className="citizen-demo-controls"
          data-demo="Stepper ChipGroup Swatches Toggle"
        >
          <Stepper
            label={t.head}
            options={heads}
            value={spec.head}
            onChange={(v) => set({ head: v as CitizenPartName })}
          />
          <ChipGroup
            label={t.headDeco}
            options={citizenOptions("Deco_Head")
              .slice(0, 8)
              .map((value) => ({ value, label: partLabel(value, lang) }))}
            value={spec.decoHead ?? []}
            onChange={(v) => set({ decoHead: v as CitizenPartName[] })}
          />
          <Swatches
            label={t.skin}
            value={spec.main ?? "#75b54b"}
            onChange={(main) => set({ main })}
          />
          <Toggle label={t.animate} checked={animate} onChange={setAnimate} />
          <Toggle
            label={t.laptop}
            checked={!!spec.laptop}
            onChange={(on) => set({ laptop: on ? "#031202" : null })}
          />
          <CopyUsage
            label={t.controlsUsage}
            code={
              '<Stepper label="Head" options={heads} value={head} onChange={setHead} />\n<Swatches label={t.skin} value={skin} onChange={setSkin} />\n<ChipGroup label="Deco" options={decos} value={on} onChange={setOn} />\n<Toggle label={t.animate} checked={animate} onChange={setAnimate} />'
            }
          />
        </Panel>
        <Panel
          className="citizen-demo-controls"
          data-demo="Lightbox Toolbar ZoomPan Kbd"
        >
          <div className="panel-top">
            <h3>{t.lookCloser}</h3>
            <Badge>Lightbox</Badge>
          </div>
          <p className="muted">
            <code>Lightbox</code> {t.lightbox[0]} <code>Toolbar</code>
            {t.lightbox[1]} <code>ZoomPan</code> {t.lightbox[2]}{" "}
            <code>Kbd</code>
            {t.lightbox[3]} <Kbd>h</Kbd> <Kbd>j</Kbd> <Kbd>k</Kbd> <Kbd>l</Kbd>{" "}
            {t.lightbox[4]} <Kbd>n</Kbd>/<Kbd>p</Kbd> {t.lightbox[5]}{" "}
            <Kbd>y</Kbd> {t.lightbox[6]} <Kbd>:</Kbd> {t.lightbox[7]}{" "}
            <Kbd>?</Kbd> {t.lightbox[8]}
          </p>
          <Toolbar label={t.openCitizen}>
            {items.map((item, i) => (
              <Button key={item.src} variant="outline" {...viewer.trigger(i)}>
                {item.title}
              </Button>
            ))}
          </Toolbar>
          <CopyUsage
            label={t.lightboxUsage}
            code={
              "const viewer = useLightbox(items.length);\n<button {...viewer.trigger(0)}>Open</button>\n<Lightbox items={items} index={viewer.index} onIndexChange={viewer.onIndexChange} />"
            }
          />
          <Lightbox
            items={items}
            index={viewer.index}
            onIndexChange={viewer.onIndexChange}
            label={t.viewer}
          />
        </Panel>
      </div>
    </>
  );
}
