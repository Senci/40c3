import { Icon } from "../../src";
import type { PageId } from "../router";
import { MadeAt, SourceLink } from "./credit";
import { UpdateNotice } from "./update";

const credits: Record<PageId, string> = {
  kit: "Official artwork CC0; fonts and Lucide glyphs retain their own licenses.",
  generator:
    "Citizen parts, icons and patterns: 40C3 design team, CC0. Part placement follows sebastian-tschen's Citizen Creator (CC0). GIF encoding: gifenc (MIT).",
  desktop:
    "Official artwork CC0; fonts, Bibata cursor (GPL-3.0) and Lucide glyphs keep their own licenses.",
};

export function Footer({ page }: { page: PageId }) {
  return (
    <footer className="site-footer">
      <span>40C3 / MODEL CITIZENS</span>
      <p>
        Independent community work, not endorsed by CCC. {credits[page]}{" "}
        <MadeAt />
      </p>
      <div className="footer-links">
        <a href="./example.html">
          Standalone CSS example
          <Icon name="arrow-up-right" />
        </a>
        <SourceLink />
      </div>
      <UpdateNotice />
    </footer>
  );
}
