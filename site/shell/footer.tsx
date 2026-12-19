import { Icon } from "../../src";
import { useSiteCopy } from "../i18n";
import type { PageId } from "../router";
import { AiDisclosureLink, MadeAt, MastodonLink, SourceLink } from "./credit";
import { UpdateNotice } from "./update";

export function Footer({ page }: { page: PageId }) {
  const copy = useSiteCopy().shell.footer;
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
        {copy.independent} {copy.credits[page]} <MadeAt />
      </p>
      <div className="footer-links">
        <a href="./example.html">
          {copy.example}
          <Icon name="arrow-up-right" />
        </a>
        <SourceLink />
        <MastodonLink />
      </div>
      <details className="footer-ai">
        <summary>{copy.ai.summary}</summary>
        <p>{copy.ai.body}</p>
        <p>
          <strong>{copy.ai.ultras}</strong>
        </p>
        <AiDisclosureLink label={copy.ai.more} />
      </details>
      <UpdateNotice />
    </footer>
  );
}
