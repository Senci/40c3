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
import { cloneCommand } from "../../shell/credit";
import { MotionSlot } from "../../shell/motion-slot";
import { HeroCitizen } from "../../shell/hero-citizen";
import { PageTitle } from "../../shell/page-title";
import { CopyUsage } from "../../shared/copy-usage";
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

type Shot = {
  src: string;
  title: string;
  alt: string;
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
  return (
    <button
      type="button"
      className="c40-lightbox-trigger"
      aria-haspopup="dialog"
      aria-label={`Zoom: ${title}`}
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

function Figures({ shots }: { shots: Shot[] }) {
  return (
    <div className="shot-grid">
      {shots.map((shot, i) => (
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
    title: "Limine boot menu",
    alt: "Limine boot menu on a dark green background with the 40C3 logo bottom right and a row of palette pixels",
  },
  {
    src: img("boot/screenshots/2-splash.png"),
    title: "Plymouth boot splash",
    alt: "Boot splash: green 40C3 Model Citizens logo above a pixel loader filling in the eight 40C3 colours",
  },
  {
    src: img("boot/screenshots/3-luks.png"),
    title: "LUKS2 disk unlock",
    alt: "Disk unlock prompt in a terminal-style panel titled LUKS2 encrypted volume, pixel padlock, passphrase field with pixel bullets, Luckycat and Blahaj on either side",
  },
  {
    src: img("boot/screenshots/4-luks-capslock.png"),
    title: "LUKS with caps lock",
    alt: "The same unlock prompt with an amber CAPS LOCK ON badge below the field",
  },
];
const session: Shot[] = [
  {
    src: img("boot/screenshots/5-greeter.png"),
    title: "Login screen (greetd + Dux greeter)",
    alt: "Login screen: 40C3 logo, a panel titled AUTH citizen access with avatar and password field, clock and date top right",
  },
  {
    src: img("boot/screenshots/6-lockscreen-editor.png"),
    title: "Lock screen (shown in the layout editor)",
    alt: "Lock screen with the same panel, smaller avatar and password row, editor controls visible",
  },
];
const shell: Shot[] = [
  {
    src: img("screenshots/greeting.png"),
    title: "fish greeting: hardware + congress gimmicks",
    w: 1240,
    h: 340,
    alt: "Terminal greeting: pixel 40C3 logo, hardware facts, countdown bar to doors open, hacker ethic of the day, a random citizen, an easter egg line, then a green fish prompt",
    wide: true,
  },
  {
    src: img("screenshots/fzf.png"),
    title: "fzf picker",
    w: 1240,
    h: 330,
    alt: "fzf fuzzy finder with green prompt, teal match count and highlighted matches",
    wide: true,
  },
];
const tools: Shot[] = [
  {
    src: img("screenshots/nvim-dashboard.png"),
    title: "LazyVim dashboard",
    alt: "LazyVim start screen with the 40C3 block logo and menu keys in amber",
  },
  {
    src: img("screenshots/nvim-code.png"),
    title: "LazyVim editing Python",
    alt: "Neovim editing Python: green keywords, amber strings, teal functions, dim green comments",
  },
  {
    src: img("screenshots/bat.png"),
    title: "bat",
    alt: "bat printing a shell script with line numbers in the 40C3 colours",
  },
  {
    src: img("screenshots/ranger.png"),
    title: "ranger",
    alt: "ranger file manager with green folders, a green selection bar and dark green borders",
  },
  {
    src: img("screenshots/btop.png"),
    title: "btop",
    alt: "btop resource monitor with green boxes and graphs going from green to amber to rose",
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
  alt: `Wallpaper: ${name.replace("40c3-", "").replace("-", " ")}`,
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

const installRows: [string, string, string][] = [
  ["Dux shell", "dux/theme.json", "~/.config/dms/themes/40c3/theme.json"],
  [
    "Terminals",
    "terminals/",
    "kitty include · ghostty theme = 40c3 · alacritty import",
  ],
  ["Hermes", "hermes/40c3.yaml", "hermes config set display.skin 40c3"],
  ["fish + fzf", "fish/40c3.fish", "~/.config/fish/conf.d/"],
  ["Greeting", "fastfetch/", "~/.config/fastfetch/"],
  ["Qt / KDE", "qt/", "color-schemes + qt6ct palette"],
  [
    "Icons / cursor",
    "icons/build.sh · cursor/build.sh",
    "builds into ~/.local/share/icons",
  ],
  ["TUI tools", "btop/ · micro/ · bat/ · ranger/", "see themes/README.md"],
  ["LazyVim", "nvim/40c3.lua", "~/.config/nvim/lua/plugins/"],
  ["Zen browser", "zen/userChrome.css", "profile chrome/ + dms-zen.css link"],
  ["Boot + LUKS + greeter", "boot/", "sudo themes/boot/install.sh"],
  ["Login + lock layout", "lock/", "python3 themes/lock/apply.py"],
  ["Profile picture", "avatar/40c3-avatar.png", "~/.face + AccountsService"],
  ["Wallpapers", "wallpapers/", "dms ipc call wallpaper set <png>"],
];

const lightboxItems: LightboxItem[] = [
  ...[boot, session, shell, tools].flat(),
  {
    src: img("avatar/40c3-avatar.png"),
    title: "Profile picture",
    alt: "Profile picture: a green cat-eared unicorn citizen with blushing cheeks on a purple tile, behind a dark laptop covered in 40C3 stickers",
  },
  ...avatars.map((name) => ({
    src: img(`avatar/options/${name}.png`),
    title: `Avatar #${name.slice(0, 2)} ${name.slice(3).replaceAll("-", " ")}`,
    alt: `Avatar option ${name.slice(3).replaceAll("-", " ")}`,
  })),
  ...wallpapers,
].map(({ src, title, alt }) => ({ src, title, alt, caption: alt }));

// New strings on this page (one place, ready for DE/EN).
const copy = {
  jumpList: "On this page",
  jumps: {
    boot: "Boot",
    session: "Login",
    shell: "Shell",
    tools: "Tools",
    face: "Avatars",
    walls: "Wallpapers",
    install: "Install",
  },
  pictures: (n: number) => `${n} pictures`,
} as const;

// The jump list: every section with its number of pictures.
const jumps: { id: keyof typeof copy.jumps; count?: number }[] = [
  { id: "boot", count: boot.length },
  { id: "session", count: session.length },
  { id: "shell", count: shell.length },
  { id: "tools", count: tools.length },
  { id: "face", count: avatars.length + 1 },
  { id: "walls", count: wallpapers.length },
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
              40C3 / MODEL CITIZENS / LINUX DESKTOP THEME
            </p>
            <PageTitle>
              Boot to
              <br />
              citizen.
            </PageTitle>
            <p className="hero-description">
              One palette from power button to prompt: boot menu, disk unlock,
              login, lock screen, shell, terminals, editors, icons, cursor and
              your own face.
              <br />
              Built for CachyOS + Hyprland + the Dux shell. Everything lives in{" "}
              <code>themes/</code>.
            </p>
            <div className="hero-actions">
              <a className="c40-button c40-button--primary" href="#install">
                Install it
                <Icon name="arrow-up-right" />
              </a>
              <span className="muted">
                Unofficial community theme.
                <br />
                Official artwork CC0, not endorsed by CCC.
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-coordinate">
              FIG. 00 / A CITIZEN, ANY CITIZEN
            </div>
            <HeroCitizen />
            <span className="art-tag">FNORD.</span>
          </div>
        </div>
        <div className="spec-strip">
          <span>
            <b>01</b> BOOT + LUKS
          </span>
          <span>
            <b>02</b> LOGIN + LOCK
          </span>
          <span>
            <b>03</b> SHELL + TUI
          </span>
          <span>
            <b>04</b> APPS + FACE
          </span>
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
            index="01 / POWER ON"
            title="Before the kernel says hello."
            badge="Limine · Plymouth · LUKS2"
          >
            <p className="lead">
              The boot menu gets the 40C3 palette and wallpaper. The Plymouth
              splash shows the logo with a pixel loader in the eight official
              colours, and the same theme draws the disk-unlock prompt: a
              terminal-style panel with a pixel padlock, square bullets and two
              citizens standing guard. The white passphrase line underneath is
              systemd&apos;s own text and can&apos;t be restyled.
            </p>
            <Figures shots={boot} />
            <CopyUsage
              label="boot install"
              code={`python3 themes/boot/build.py      # render the theme
themes/boot/preview-vm.sh          # screenshot it in a throwaway VM, no sudo
sudo themes/boot/install.sh        # install (backs up, --undo restores)`}
            />
          </Section>

          <Section
            id="session"
            index="02 / WHO GOES THERE"
            title="Login and lock, same panel."
            badge="greetd · Dux greeter"
          >
            <p className="lead">
              Login and lock screen share the LUKS panel as their background.
              The Dux clock, date and password widgets sit in its slots. A small
              wrapper turns off the greeter&apos;s built-in blur so the panel
              stays crisp; the lock screen draws the avatar row smaller than the
              greeter.
            </p>
            <Figures shots={session} />
            <CopyUsage
              label="lock layout"
              code="python3 themes/lock/apply.py     # --undo restores"
            />
          </Section>

          <Section
            id="shell"
            index="03 / PROMPT"
            title="A shell with opinions."
            badge="fish · fastfetch · fzf"
          >
            <p className="lead">
              Every new terminal greets you with hardware facts and a congress
              block: a countdown bar to doors open, the hacker ethic of the day,
              a random official citizen, years since 1C3 and one of fifty-one
              easter eggs. Some only appear at 13:37, at 23:23, around 4am, on
              day one or by a 1-in-42 chance. The pure prompt, syntax
              highlighting, completion pager and fzf all use the palette.
            </p>
            <Figures shots={shell} />
          </Section>

          <Section
            id="tools"
            index="04 / TOOLS"
            title="Green where it counts."
            badge="LazyVim · bat · ranger · btop"
          >
            <p className="lead">
              LazyVim keeps tokyonight&apos;s plugin coverage with the 40C3
              colours swapped in and a 40C3 dashboard. bat, micro, ranger and
              btop get matching themes; ranger uses the terminal palette, so it
              follows the terminal theme.
            </p>
            <Figures shots={tools} />
          </Section>

          <Section
            id="face"
            index="05 / FACE"
            title="Pick a citizen."
            badge="Citizen Creator parts · CC0"
          >
            <p className="lead">
              The profile picture is a citizen made in the 40C3 Citizen Creator,
              dressed up with the official unicorn horn and blush parts and a
              laptop covered in deco-icon stickers. Sixteen more citizens come
              from the same parts.
            </p>
            <figure className="face-avatar">
              <Zoomable
                src={img("avatar/40c3-avatar.png")}
                alt="Profile picture: a green cat-eared unicorn citizen with blushing cheeks on a purple tile, behind a dark laptop covered in 40C3 stickers"
                title="Profile picture"
                w={1024}
                h={1024}
                sizes="320px"
              />
              <figcaption>
                <span className="fig">FIG. 00</span> the profile picture: a
                citizen, horned
              </figcaption>
            </figure>
            <div className="avatar-grid">
              {avatars.map((name) => (
                <figure key={name}>
                  <Zoomable
                    src={img(`avatar/options/${name}.png`)}
                    alt={`Avatar option ${name.slice(3).replaceAll("-", " ")}`}
                    title={`Avatar #${name.slice(0, 2)} ${name.slice(3).replaceAll("-", " ")}`}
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
            index="06 / BACKDROP"
            title="Wallpapers."
            badge="1920 × 1200"
          >
            <Figures shots={wallpapers} />
          </Section>

          <MotionSlot name="chaospost">
            {({ paused }) => (
              <Chaospost from="REPO" to="~/.config" paused={paused} />
            )}
          </MotionSlot>
          <Section
            id="install"
            index="07 / INSTALL"
            title="Take it home."
            badge="themes/"
          >
            <p className="lead">
              Every target has its own folder with the file to copy or a script
              to run. Edited configs are backed up with a <code>.pre-40c3</code>{" "}
              suffix; root-owned parts come with <code>--undo</code>.
            </p>
            <CopyUsage label="clone" code={cloneCommand} />
            <Panel
              className="install-table"
              tabIndex={0}
              aria-label="Install reference (scrolls sideways)"
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">Target</th>
                    <th scope="col">Source</th>
                    <th scope="col">Goes to / run</th>
                  </tr>
                </thead>
                <tbody>
                  {installRows.map(([target, source, dest]) => (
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
          label="Screenshot viewer"
        />
      </div>
    </OpenImage.Provider>
  );
}
