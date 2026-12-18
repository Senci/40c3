import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  Badge,
  Chaospost,
  CircuitPulse,
  Icon,
  Lightbox,
  Panel,
  type LightboxItem,
} from "../../../src";
import { cloneCommand, releaseAsset, releasePage } from "../../shell/credit";
import { MotionSlot } from "../../shell/motion-slot";
import { HeroCitizen } from "../../shell/hero-citizen";
import { PageTitle } from "../../shell/page-title";
import { CopyUsage } from "../../shared/copy-usage";
import { useLang, useSiteCopy, type SiteMessages } from "../../i18n";
import "./desktop.css";

// Only these images are bundled (avatar/options/anon-* sources stay out of the site).
const files = import.meta.glob<string>(
  [
    "../../../themes/boot/screenshots/*.png",
    "../../../themes/screenshots/*.png",
    "../../../themes/wallpapers/*.png",
    "../../../themes/avatar/40c3-avatar.png",
    "../../../themes/avatar/options/[0-9]*.png",
  ],
  { eager: true, query: "?url", import: "default" },
);
const img = (path: string) => {
  const url = files[`../../../themes/${path}`];
  if (!url) throw new Error(`missing image themes/${path}`);
  return url;
};

type ShotKey = keyof SiteMessages["desktop"]["shots"];
type Shot = {
  src: string;
  /** Title and alt text come from `desktop.shots[key]`; wallpapers bring their own. */
  key?: ShotKey;
  title?: string;
  alt?: string;
  wide?: boolean;
  /** Intrinsic size: reserves the box before the PNG arrives (no layout shift). */
  w?: number;
  h?: number;
};

// Every image on the page opens in one shared lightbox.
const OpenImage = createContext<(src: string) => void>(() => undefined);
function Zoomable({
  src,
  alt,
  title,
  w = 1920,
  h = 1200,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  src: string;
  alt: string;
  title: string;
  w?: number | undefined;
  h?: number | undefined;
  sizes?: string;
}) {
  const open = useContext(OpenImage);
  const t = useSiteCopy().desktop;
  return (
    <button
      type="button"
      className="c40-lightbox-trigger"
      aria-haspopup="dialog"
      aria-label={t.zoom(title)}
      onClick={() => open(src)}
    >
      <img
        src={src}
        alt={alt}
        width={w}
        height={h}
        sizes={sizes}
        loading="lazy"
        decoding="async"
      />
    </button>
  );
}

/** Title and alt of a shot in the current language. */
function useShotText() {
  const t = useSiteCopy().desktop;
  return (shot: Shot): Shot & { title: string; alt: string } => {
    if (shot.key) {
      const [title = "", alt = ""] = t.shots[shot.key];
      return { ...shot, title, alt };
    }
    const name = shot.title ?? "";
    return { ...shot, title: name, alt: t.wallpaperAlt(name) };
  };
}

function Figures({ shots }: { shots: Shot[] }) {
  const text = useShotText();
  return (
    <div className="shot-grid">
      {shots.map(text).map((shot, i) => (
        <figure key={shot.src} className={shot.wide ? "shot wide" : "shot"}>
          <Zoomable
            src={shot.src}
            alt={shot.alt}
            title={shot.title}
            w={shot.w}
            h={shot.h}
            sizes={shot.wide ? "100vw" : "(min-width: 760px) 50vw, 100vw"}
          />
          <figcaption>
            <span className="fig">FIG. {String(i + 1).padStart(2, "0")}</span>{" "}
            {shot.title}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function Section({
  id,
  index,
  title,
  badge,
  children,
}: {
  id: string;
  index: string;
  title: string;
  badge: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="desk-section" aria-labelledby={`${id}-title`}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{index}</p>
          <h2 id={`${id}-title`}>{title}</h2>
        </div>
        <Badge>{badge}</Badge>
      </div>
      {children}
    </section>
  );
}

const boot: Shot[] = [
  {
    src: img("boot/screenshots/1-limine.png"),
    key: "limine",
  },
  {
    src: img("boot/screenshots/2-splash.png"),
    key: "splash",
  },
  {
    src: img("boot/screenshots/3-luks.png"),
    key: "luks",
  },
  {
    src: img("boot/screenshots/4-luks-capslock.png"),
    key: "luksCaps",
  },
];
const session: Shot[] = [
  {
    src: img("boot/screenshots/5-greeter.png"),
    key: "greeter",
  },
  {
    src: img("boot/screenshots/6-lockscreen-editor.png"),
    key: "lock",
  },
];
const shell: Shot[] = [
  {
    src: img("screenshots/greeting.png"),
    key: "greeting",
    w: 1240,
    h: 340,
    wide: true,
  },
  {
    src: img("screenshots/fzf.png"),
    key: "fzf",
    w: 1240,
    h: 330,
    wide: true,
  },
];
const tools: Shot[] = [
  {
    src: img("screenshots/nvim-dashboard.png"),
    key: "nvimDashboard",
  },
  {
    src: img("screenshots/nvim-code.png"),
    key: "nvimCode",
  },
  {
    src: img("screenshots/bat.png"),
    key: "bat",
  },
  {
    src: img("screenshots/ranger.png"),
    key: "ranger",
  },
  {
    src: img("screenshots/btop.png"),
    key: "btop",
    wide: true,
  },
];
const wallpapers: Shot[] = [
  "40c3-banner-dark",
  "40c3-banner-light",
  "40c3-citizens",
  "40c3-patterns",
].map((name) => ({
  src: img(`wallpapers/${name}-1920x1200.png`),
  title: name.replace("40c3-", "").replace("-", " "),
}));
const avatars = [
  "01-hacker-beanie",
  "02-masked-anon",
  "03-skull-root",
  "04-cat-hacker",
  "05-punk-phreaker",
  "06-agent-deckt",
  "07-gnome-sysadmin",
  "08-longhair-streamer",
  "09-cap-phreak",
  "10-unicorn-dev",
  "11-eyepatch-pirate",
  "12-triangle-model",
  "13-helmet-hardware",
  "14-catears-lemon",
  "15-hoodie-mono",
  "16-music-chaos",
];

/** Every picture on the page, in one lightbox, in the current language. */
function useLightboxItems(): LightboxItem[] {
  const t = useSiteCopy().desktop;
  const text = useShotText();
  return [
    ...[boot, session, shell, tools].flat().map(text),
    {
      src: img("avatar/40c3-avatar.png"),
      title: t.profile.title,
      alt: t.profile.alt,
    },
    ...avatars.map((name) => ({
      src: img(`avatar/options/${name}.png`),
      title: t.avatarTitle(name.slice(0, 2), avatarName(name)),
      alt: t.avatarAlt(avatarName(name)),
    })),
    ...wallpapers.map(text),
  ].map(({ src, title, alt }) => ({ src, title, alt, caption: alt }));
}
const avatarName = (name: string) => name.slice(3).replaceAll("-", " ");

type AssetKey =
  keyof SiteMessages["desktop"]["sections"]["downloads"]["assets"];
// Release assets built by scripts/release-themes.sh (sizes of desktop-theme-v1, in bytes).
const downloads: { key: AssetKey; file: string; bytes: number }[] = [
  { key: "cursor", file: "40C3-Cursor.tar.gz", bytes: 10_440_413 },
  { key: "wallpapers", file: "40C3-wallpapers.zip", bytes: 1_313_677 },
  { key: "terminals", file: "40C3-terminals.zip", bytes: 16_041 },
  { key: "bootLock", file: "40C3-boot-lock.zip", bytes: 268_307 },
];
const cursorInstall = `tar -xzf 40C3-Cursor.tar.gz -C ~/.local/share/icons
hyprctl setcursor 40C3-Cursor 24`;

/** 10440419 → "10.4 MB" / "10,4 MB" (decimal units, like GitHub shows them). */
function useFileSize() {
  const lang = useLang();
  return (bytes: number) => {
    const [value, unit] =
      bytes >= 1e6 ? [bytes / 1e6, "MB"] : [bytes / 1e3, "KB"];
    const digits = value < 100 ? 1 : 0;
    return `${value.toLocaleString(lang, { maximumFractionDigits: digits })} ${unit}`;
  };
}

function Downloads() {
  const t = useSiteCopy().desktop.sections.downloads;
  const size = useFileSize();
  return (
    <>
      <ul className="download-list">
        {downloads.map(({ key, file, bytes }) => {
          const [title = "", inside = "", license = ""] = t.assets[key];
          return (
            <li key={key} className="download">
              <h3>{title}</h3>
              <p>{inside}</p>
              <dl>
                <div>
                  <dt>{t.size}</dt>
                  <dd>{size(bytes)}</dd>
                </div>
                <div>
                  <dt>{t.license}</dt>
                  <dd>{license}</dd>
                </div>
              </dl>
              <a
                className="c40-button c40-button--outline download-link"
                href={releaseAsset(file)}
                aria-label={t.download(file)}
                download
              >
                <Icon name="download" />
                <code>{file}</code>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="download-meta">
        <a href={releaseAsset("SHA256SUMS")} download>
          {t.checksums}
        </a>
        <a href={releasePage}>
          {t.release}
          <Icon name="arrow-up-right" />
        </a>
      </p>
      <CopyUsage label={t.usage} code={cursorInstall} />
      <p className="lead download-note">{t.icons}</p>
    </>
  );
}

type JumpId = keyof SiteMessages["desktop"]["jumps"];
// The jump list: every section with its number of pictures.
const jumps: { id: JumpId; count?: number }[] = [
  { id: "boot", count: boot.length },
  { id: "session", count: session.length },
  { id: "shell", count: shell.length },
  { id: "tools", count: tools.length },
  { id: "face", count: avatars.length + 1 },
  { id: "walls", count: wallpapers.length },
  { id: "downloads" },
  { id: "install" },
];

/** The section currently under the sticky jump list. */
function useCurrentSection(ids: readonly string[]) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          seen.set(entry.target.id, entry.isIntersecting);
        setCurrent(ids.find((id) => seen.get(id)) ?? null);
      },
      { rootMargin: "-80px 0px -55% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ids]);
  return current;
}
const jumpIds = jumps.map((jump) => jump.id);

export default function DesktopPage() {
  const copy = useSiteCopy().desktop;
  const lightboxItems = useLightboxItems();
  const [shown, setShown] = useState<number | null>(null);
  const current = useCurrentSection(jumpIds);
  const openImage = (src: string) =>
    setShown(lightboxItems.findIndex((item) => item.src === src));
  return (
    <OpenImage.Provider value={openImage}>
      <div className="desk-page">
        <div className="hero desk-hero">
          <MotionSlot name="circuit" className="desk-hero-bg">
            {({ paused }) => (
              <CircuitPulse pattern={2} height={320} paused={paused} />
            )}
          </MotionSlot>
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="signal-dot" />
              {copy.eyebrow}
            </p>
            <PageTitle>
              {copy.title[0]}
              <br />
              {copy.title[1]}
            </PageTitle>
            <p className="hero-description">
              {copy.description[0]}
              <br />
              {copy.description[1]} <code>themes/</code>
              {copy.description[2]}
            </p>
            <div className="hero-actions">
              <a className="c40-button c40-button--primary" href="#install">
                {copy.installIt}
                <Icon name="arrow-up-right" />
              </a>
              <span className="muted">
                {copy.unofficial[0]}
                <br />
                {copy.unofficial[1]}
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-coordinate">{copy.fig}</div>
            <HeroCitizen />
            <span className="art-tag">FNORD.</span>
          </div>
        </div>
        <div className="spec-strip">
          {copy.spec.map((item, i) => (
            <span key={item}>
              <b>{String(i + 1).padStart(2, "0")}</b> {item}
            </span>
          ))}
        </div>
        <nav className="jump-list" aria-label={copy.jumpList}>
          <ol>
            {jumps.map(({ id, count }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={current === id ? "true" : undefined}
                >
                  {copy.jumps[id]}
                  {count ? (
                    <span className="jump-count" title={copy.pictures(count)}>
                      {count}
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="workspace">
          <Section
            id="boot"
            index={copy.sections.boot.index}
            title={copy.sections.boot.title}
            badge="Limine · Plymouth · LUKS2"
          >
            <p className="lead">{copy.sections.boot.lead}</p>
            <Figures shots={boot} />
            <CopyUsage
              label={copy.sections.boot.usage}
              code={`python3 themes/boot/build.py      # render the theme
themes/boot/preview-vm.sh          # screenshot it in a throwaway VM, no sudo
sudo themes/boot/install.sh        # install (backs up, --undo restores)`}
            />
          </Section>

          <Section
            id="session"
            index={copy.sections.session.index}
            title={copy.sections.session.title}
            badge="greetd · Dux greeter"
          >
            <p className="lead">{copy.sections.session.lead}</p>
            <Figures shots={session} />
            <CopyUsage
              label={copy.sections.session.usage}
              code="python3 themes/lock/apply.py     # --undo restores"
            />
          </Section>

          <Section
            id="shell"
            index={copy.sections.shell.index}
            title={copy.sections.shell.title}
            badge="fish · fastfetch · fzf"
          >
            <p className="lead">{copy.sections.shell.lead}</p>
            <Figures shots={shell} />
          </Section>

          <Section
            id="tools"
            index={copy.sections.tools.index}
            title={copy.sections.tools.title}
            badge="LazyVim · bat · ranger · btop"
          >
            <p className="lead">{copy.sections.tools.lead}</p>
            <Figures shots={tools} />
          </Section>

          <Section
            id="face"
            index={copy.sections.face.index}
            title={copy.sections.face.title}
            badge={copy.sections.face.badge}
          >
            <p className="lead">{copy.sections.face.lead}</p>
            <figure className="face-avatar">
              <Zoomable
                src={img("avatar/40c3-avatar.png")}
                alt={copy.profile.alt}
                title={copy.profile.title}
                w={1024}
                h={1024}
                sizes="320px"
              />
              <figcaption>
                <span className="fig">FIG. 00</span> {copy.profile.caption}
              </figcaption>
            </figure>
            <div className="avatar-grid">
              {avatars.map((name) => (
                <figure key={name}>
                  <Zoomable
                    src={img(`avatar/options/${name}.png`)}
                    alt={copy.avatarAlt(avatarName(name))}
                    title={copy.avatarTitle(name.slice(0, 2), avatarName(name))}
                    w={512}
                    h={512}
                    sizes="(min-width: 760px) 180px, 45vw"
                  />
                  <figcaption>
                    <span className="fig">#{name.slice(0, 2)}</span>{" "}
                    {name.slice(3).replaceAll("-", " ")}
                  </figcaption>
                </figure>
              ))}
            </div>
          </Section>

          <Section
            id="walls"
            index={copy.sections.walls.index}
            title={copy.sections.walls.title}
            badge="1920 × 1200"
          >
            <Figures shots={wallpapers} />
          </Section>

          <Section
            id="downloads"
            index={copy.sections.downloads.index}
            title={copy.sections.downloads.title}
            badge={copy.sections.downloads.badge}
          >
            <p className="lead">{copy.sections.downloads.lead}</p>
            <Downloads />
          </Section>

          <MotionSlot name="chaospost">
            {({ paused }) => (
              <Chaospost from="REPO" to="~/.config" paused={paused} />
            )}
          </MotionSlot>
          <Section
            id="install"
            index={copy.sections.install.index}
            title={copy.sections.install.title}
            badge="themes/"
          >
            <p className="lead">
              {copy.sections.install.lead[0]} <code>.pre-40c3</code>{" "}
              {copy.sections.install.lead[1]} <code>--undo</code>
              {copy.sections.install.lead[2]}
            </p>
            <CopyUsage
              label={copy.sections.install.clone}
              code={cloneCommand}
            />
            <Panel
              className="install-table"
              tabIndex={0}
              aria-label={copy.sections.install.table}
            >
              <table>
                <thead>
                  <tr>
                    {copy.sections.install.head.map((head) => (
                      <th scope="col" key={head}>
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {copy.installRows.map(([target, source, dest]) => (
                    <tr key={target}>
                      <th scope="row">{target}</th>
                      <td>
                        <code>{source}</code>
                      </td>
                      <td>
                        <code>{dest}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          </Section>
        </div>
        <Lightbox
          items={lightboxItems}
          index={shown}
          onIndexChange={setShown}
          label={copy.viewer}
        />
      </div>
    </OpenImage.Provider>
  );
}
