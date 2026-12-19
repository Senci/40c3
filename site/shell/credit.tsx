import { CornerLink, Icon } from "../../src";
import { useSiteCopy } from "../i18n";

// Every outbound link of the site lives in this file. They are plain links:
// nothing is requested until someone clicks one.
const repo = "https://github.com/Senci/40c3";
/** The README's table of every public export (signatures and contracts). */
export const readmeExports = `${repo}#public-exports`;

/** Where this was made. */
export function MadeAt() {
  const [before, after] = useSiteCopy().shell.madeAt;
  return (
    <>
      {before}{" "}
      <a className="footer-inline" href="https://computerfreunde-barmbek.de/">
        Computerfreunde Barmbek
      </a>
      {after}
    </>
  );
}

/** The repo, as a folded 40C3 corner in the top right of every page. */
export function SourceCorner() {
  return <CornerLink href={repo} label={useSiteCopy().shell.source} />;
}

/** The repo, as a plain footer link. */
export function SourceLink() {
  const label = useSiteCopy().shell.sourceLink;
  return (
    <a href={repo}>
      {label}
      <Icon name="arrow-up-right" />
    </a>
  );
}

/** The README's AI disclosure: how this was made. */
export const aiDisclosure = `${repo}#how-this-was-made-ai-disclosure`;
export function AiDisclosureLink({ label }: { label: string }) {
  return (
    <a href={aiDisclosure}>
      {label}
      <Icon name="arrow-up-right" />
    </a>
  );
}

/** Senci on Mastodon; rel="me" verifies the site on the profile. */
export function MastodonLink() {
  return (
    <a href="https://chaos.social/@senci" rel="me">
      @senci@chaos.social
      <Icon name="arrow-up-right" />
    </a>
  );
}

/** Shell command to get the desktop theme files. */
export const cloneCommand = `git clone ${repo} && cd 40c3/themes`;

/**
 * The release the desktop downloads come from. Pinned (not `releases/latest`):
 * a later release without these assets (say, a kit npm release) must not break
 * the links or the sizes the page states. Bump with scripts/release-themes.sh.
 */
export const desktopRelease = "desktop-theme-v1";

/** A ready-made desktop theme archive from that release. */
export const releaseAsset = (file: string) =>
  `${repo}/releases/download/${desktopRelease}/${encodeURIComponent(file)}`;

/** That release's page (notes, every asset, checksums). */
export const releasePage = `${repo}/releases/tag/${desktopRelease}`;
