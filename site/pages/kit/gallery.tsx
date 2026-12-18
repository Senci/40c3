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
import { CopyUsage } from "../../shared/copy-usage";

export function Gallery() {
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
      caption: `${asset} · official 40C3 artwork, CC0`,
    };
  });
  return (
    <section aria-label="Official graphic gallery">
      <div className="section-heading">
        <div>
          <p className="eyebrow">04 / VISUAL VOCABULARY</p>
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
        {filtered.map((asset, i) => {
          const name = asset.split("/").pop()!.replace(".svg", "");
          return (
            <article className="graphic-card" key={asset}>
              <div className="graphic-preview" data-surface={preview}>
                <button
                  {...viewer.trigger(i)}
                  className="c40-lightbox-trigger"
                  aria-label={`Zoom: ${name}`}
                >
                  <Artwork asset={asset} alt={name} />
                </button>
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
      <Lightbox
        items={items}
        index={viewer.index}
        onIndexChange={viewer.onIndexChange}
        label="Artwork viewer"
      />
    </section>
  );
}
