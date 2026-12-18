import { CornerLink, Icon } from "../../src";

// Every outbound link of the site lives in this file. They are plain links:
// nothing is requested until someone clicks one.
const repo = "https://github.com/Senci/40c3";

/** Where this was made. */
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
  return <CornerLink href={repo} label="Source code on GitHub: Senci/40c3" />;
}

/** The repo, as a plain footer link. */
export function SourceLink() {
  return (
    <a href={repo}>
      Source on GitHub
      <Icon name="arrow-up-right" />
    </a>
  );
}

/** Shell command to get the desktop theme files. */
export const cloneCommand = `git clone ${repo} && cd 40c3/themes`;
