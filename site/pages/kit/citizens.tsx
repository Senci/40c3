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
import { CopyUsage } from "../../shared/copy-usage";

const officialCitizens = (Object.keys(artwork) as AssetName[])
  .filter((asset) => asset.includes("/Citizens/"))
  .map((asset) => {
    const name = asset.split("/").pop()!.replace(".svg", "");
    return {
      src: artwork[asset],
      alt: `${name}, an official citizen`,
      title: name,
    };
  });
export function Citizens() {
  const [spec, setSpec] = useState<CitizenSpec>(defaultCitizen);
  const [animate, setAnimate] = useState(false);
  const viewer = useLightbox(officialCitizens.length);
  const set = (patch: Partial<CitizenSpec>) =>
    setSpec((s) => ({ ...s, ...patch }));
  const heads = citizenOptions("Head").map((value) => ({
    value,
    label: partLabel(value),
  }));
  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">02 / CITIZEN PARTS</p>
          <h2>Build a citizen. Break the mould.</h2>
        </div>
        <Badge>77 official parts · CC0</Badge>
      </div>
      <p className="muted">
        <code>Citizen</code> composes the official Citizen Creator parts into
        one image; the controls around it are ordinary kit components you can
        reuse for anything. The full workbench lives in the{" "}
        <a href="./#/generator" onClick={onAppLink}>
          citizen generator
        </a>
        .
      </p>
      <div className="component-grid">
        <Panel>
          <Citizen
            spec={spec}
            animate={animate}
            round
            alt="A citizen assembled from official parts"
          />
          <CopyUsage
            label="citizen usage"
            code={
              '<Citizen spec={defaultCitizen} animate round alt="My citizen" />'
            }
          />
        </Panel>
        <Panel className="citizen-demo-controls">
          <Stepper
            label="Head"
            options={heads}
            value={spec.head}
            onChange={(v) => set({ head: v as CitizenPartName })}
          />
          <ChipGroup
            label="Head deco"
            options={citizenOptions("Deco_Head")
              .slice(0, 8)
              .map((value) => ({ value, label: partLabel(value) }))}
            value={spec.decoHead ?? []}
            onChange={(v) => set({ decoHead: v as CitizenPartName[] })}
          />
          <Swatches
            label="Skin"
            value={spec.main ?? "#75b54b"}
            onChange={(main) => set({ main })}
          />
          <Toggle label="Animate" checked={animate} onChange={setAnimate} />
          <Toggle
            label="Laptop with stickers"
            checked={!!spec.laptop}
            onChange={(on) => set({ laptop: on ? "#031202" : null })}
          />
          <CopyUsage
            label="controls usage"
            code={
              '<Stepper label="Head" options={heads} value={head} onChange={setHead} />\n<Swatches label="Skin" value={skin} onChange={setSkin} />\n<ChipGroup label="Deco" options={decos} value={on} onChange={setOn} />\n<Toggle label="Animate" checked={animate} onChange={setAnimate} />'
            }
          />
        </Panel>
        <Panel className="citizen-demo-controls">
          <div className="panel-top">
            <h3>Look closer.</h3>
            <Badge>Lightbox</Badge>
          </div>
          <p className="muted">
            <code>Lightbox</code> is built from <code>Toolbar</code>,{" "}
            <code>ZoomPan</code> and <code>Kbd</code>: wheel, pinch or keys to
            zoom, drag to pan, and vim muscle memory for the rest — <Kbd>h</Kbd>{" "}
            <Kbd>j</Kbd> <Kbd>k</Kbd> <Kbd>l</Kbd> pan, <Kbd>n</Kbd>/
            <Kbd>p</Kbd> flip, <Kbd>y</Kbd> yanks the image, <Kbd>:</Kbd> opens
            a command line, <Kbd>?</Kbd> lists the rest.
          </p>
          <Toolbar label="Open a citizen">
            {officialCitizens.map((item, i) => (
              <Button key={item.src} variant="outline" {...viewer.trigger(i)}>
                {item.title}
              </Button>
            ))}
          </Toolbar>
          <CopyUsage
            label="lightbox usage"
            code={
              "const viewer = useLightbox(items.length);\n<button {...viewer.trigger(0)}>Open</button>\n<Lightbox items={items} index={viewer.index} onIndexChange={viewer.onIndexChange} />"
            }
          />
          <Lightbox
            items={officialCitizens}
            index={viewer.index}
            onIndexChange={viewer.onIndexChange}
            label="Citizen viewer"
          />
        </Panel>
      </div>
    </>
  );
}
