import { useState } from "react";
import {
  Artwork,
  Badge,
  Button,
  FormControl,
  Lightbox,
  artwork,
  useLightbox,
  type AssetName,
} from "../../../src";
import { useSiteCopy } from "../../i18n";
import { CopyUsage } from "../../shared/copy-usage";

export function Gallery() {
  const t = useSiteCopy().kit.gallery;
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
  const viewer = useLightbox(filtered.length);
  const items = filtered.map((asset) => {
    const name = asset.split("/").pop()!.replace(".svg", "");
    return {
      src: artwork[asset],
      alt: name,
      title: name,
      caption: t.caption(asset),
    };
  });
  return (
    <section aria-label={t.label}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
        </div>
        <Badge>{t.badge}</Badge>
      </div>
      <p className="muted">{t.intro}</p>
      <div className="gallery-tools">
        <FormControl
          label={t.search}
          placeholder={t.placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <label className="select-label">
          {t.collection}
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
              <option key={value} value={value}>
                {value === "All" ? t.all : value}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="gallery-preview-control">
        <Button
          variant="outline"
          onClick={() => setPreview(preview === "dark" ? "pale" : "dark")}
        >
          {t.previewOn[preview === "dark" ? "pale" : "dark"]}
        </Button>
        <span className="muted">{t.previewNote}</span>
      </div>
      <p role="status">{t.count(filtered.length)}</p>
      <div className="gallery-grid" data-demo="Artwork useLightbox">
        {filtered.map((asset, i) => {
          const name = asset.split("/").pop()!.replace(".svg", "");
          return (
            <article className="graphic-card" key={asset}>
              <div className="graphic-preview" data-surface={preview}>
                <button
                  {...viewer.trigger(i)}
                  className="c40-lightbox-trigger"
                  aria-label={t.zoom(name)}
                >
                  <Artwork asset={asset} alt={name} />
                </button>
              </div>
              <div className="graphic-meta">
                <h3>{name}</h3>
                <span>{asset.split("/")[1] ?? t.banner} / CC0</span>
                <CopyUsage
                  label={t.usage(name)}
                  code={`<Artwork asset="${asset}" alt="${name}" />`}
                />
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && <p>{t.empty}</p>}
      <Lightbox
        items={items}
        index={viewer.index}
        onIndexChange={viewer.onIndexChange}
        label={t.viewer}
      />
    </section>
  );
}
