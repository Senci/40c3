import { Icon } from "../../src";
import type { PageId } from "../router";
import { MadeAt, SourceLink } from "./credit";
import { UpdateNotice } from "./update";

const copy = {
  harmless: "Mostly harmless. Answer:",
  answerTitle:
    "The Answer to the Ultimate Question of Life, the Universe, and Everything",
  question: ". Question: pending.",
} as const;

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
      <div className="footer-brand">
        <span>40C3 / MODEL CITIZENS</span>
        <span className="mostly-harmless">
          {copy.harmless} <abbr title={copy.answerTitle}>42</abbr>
          {copy.question}
        </span>
      </div>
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
