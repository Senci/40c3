import { Icon, ShuffleCitizen, type CitizenSpec } from "../../src";
import { encodeSpec } from "../pages/generator/spec-url";
import { useSiteCopy } from "../i18n";
import { navigate } from "../router";
import { onAppLink } from "./header";

/** The real generator URL for a citizen: `./?c=<base64 JSON>#/generator`. */
export function generatorHref(spec: CitizenSpec): string {
  return `./?c=${encodeURIComponent(encodeSpec(spec))}#/generator`;
}

/** Open a citizen in the generator through the router (Back returns here). */
export function openInGenerator(spec: CitizenSpec) {
  navigate(generatorHref(spec));
}

/** A real link (middle-click, copy link) styled as a button. */
export function EditInGenerator({
  spec,
  className = "",
}: {
  spec: CitizenSpec;
  className?: string;
}) {
  const copy = useSiteCopy().shell.hero;
  return (
    <a
      className={`c40-button c40-button--outline edit-in-generator ${className}`}
      href={generatorHref(spec)}
      title={copy.editTitle}
      onClick={onAppLink}
    >
      <Icon name="arrow-up-right" />
      {copy.edit}
    </a>
  );
}

/**
 * The hero citizen of the kit and desktop pages: a ShuffleCitizen that can be
 * taken to the generator as it is (via ShuffleCitizen's `actions` row).
 */
export function HeroCitizen() {
  const copy = useSiteCopy().shell.hero;
  return (
    <div className="hero-shuffle-wrap" title={copy.improbable}>
      <ShuffleCitizen
        className="hero-shuffle"
        size={320}
        round
        animate
        alt={copy.alt}
        actions={(spec) => (
          <EditInGenerator spec={spec} className="hero-edit" />
        )}
      />
    </div>
  );
}
