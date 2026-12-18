import { CornerLink } from "../src";

/** Where this was made. A plain outbound link: nothing is requested until someone clicks it. */
export function MadeAt() {
  return (
    <>
      Made in Hamburg at the{" "}
      <a className="footer-inline" href="https://computerfreunde-barmbek.de/">
        Computerfreunde Barmbek
      </a>
      , an underground hackerspace since 2018.
    </>
  );
}

/** The repo, as a folded 40C3 corner in the top right of every page. */
export function SourceCorner() {
  return (
    <CornerLink
      href="https://github.com/Senci/40c3"
      label="Source code on GitHub: Senci/40c3"
    />
  );
}
