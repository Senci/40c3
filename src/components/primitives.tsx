import {
  createElement,
  type ComponentProps,
  type ReactNode,
  useId,
  useState,
} from "react";
import icons from "../icons.json";
import { artwork, type AssetName } from "../catalog";
export const iconNames = [
  "arrow-up-right",
  "check",
  "copy",
  "moon",
  "sun",
  "search",
  "pause",
  "play",
  "terminal",
  "x",
  "zoom-in",
  "zoom-out",
  "chevron-left",
  "chevron-right",
  "download",
  "scan",
  "rotate-cw",
  "keyboard",
  "link",
  "external-link",
  "expand",
  "github",
  "git-fork",
  "undo-2",
  "redo-2",
  "lock",
  "lock-open",
  "dices",
  "rotate-ccw",
  "flip-horizontal-2",
  "pipette",
  "move",
  "plus",
  "minus",
  "ellipsis",
  "arrow-up",
  "arrow-down",
  "arrow-up-to-line",
  "arrow-down-to-line",
  "grip-vertical",
  "save",
] as const;
export type IconName = (typeof iconNames)[number];
export type IconProps = { name: IconName; label?: string; className?: string };
export function Icon({ name, label, className = "" }: IconProps) {
  return (
    <svg
      className={`c40-icon ${className}`}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {icons[name].map((shape, index) =>
        createElement(shape.tag, { ...shape.attrs, key: index }),
      )}
    </svg>
  );
}
export type IconButtonProps = Omit<ButtonProps, "children" | "aria-label"> & {
  label: string;
  icon: IconName;
};
export function IconButton({ label, icon, ...props }: IconButtonProps) {
  return (
    <Button {...props} aria-label={label}>
      <Icon name={icon} />
    </Button>
  );
}
export type FormControlProps = ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: string;
};
export function FormControl({
  label,
  hint,
  error,
  id,
  className = "",
  "aria-describedby": describedBy,
  ...props
}: FormControlProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const description =
    [describedBy, hint && `${fieldId}-hint`, error && `${fieldId}-error`]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div className={`c40-field ${className}`}>
      <label htmlFor={fieldId}>{label}</label>
      <input
        {...props}
        id={fieldId}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={description}
      />
      {hint && <small id={`${fieldId}-hint`}>{hint}</small>}
      {error && (
        <small className="c40-error" id={`${fieldId}-error`}>
          {error}
        </small>
      )}
    </div>
  );
}
export type PanelProps = ComponentProps<"section">;
export function Panel({ className = "", ...props }: PanelProps) {
  return <section className={`c40-panel ${className}`} {...props} />;
}
export type BadgeProps = ComponentProps<"span"> & {
  tone?: "neutral" | "accent";
  /** Announce text changes politely (`role="status"`), e.g. for export progress. */
  live?: boolean;
};
export function Badge({
  className = "",
  tone = "neutral",
  live = false,
  ...props
}: BadgeProps) {
  return (
    <span
      role={live ? "status" : undefined}
      aria-live={live ? "polite" : undefined}
      aria-atomic={live ? true : undefined}
      className={`c40-badge c40-badge--${tone} ${className}`}
      {...props}
    />
  );
}
export type TabItem = { id: string; label: string; content: ReactNode };
export type TabsProps = {
  label: string;
  items: readonly TabItem[];
  defaultId?: string;
};
export function Tabs({ label, items, defaultId }: TabsProps) {
  const prefix = useId();
  const [selected, setSelected] = useState(defaultId ?? items[0]?.id);
  const active = items.some((item) => item.id === selected)
    ? selected
    : items[0]?.id;
  return (
    <div className="c40-tabs">
      <div role="tablist" aria-label={label}>
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${prefix}-tab-${item.id}`}
            aria-controls={`${prefix}-panel-${item.id}`}
            aria-selected={active === item.id}
            tabIndex={active === item.id ? 0 : -1}
            onClick={() => setSelected(item.id)}
            onKeyDown={(event) => {
              let next: number;
              switch (event.key) {
                case "ArrowRight":
                  next = (index + 1) % items.length;
                  break;
                case "ArrowLeft":
                  next = (index - 1 + items.length) % items.length;
                  break;
                case "Home":
                  next = 0;
                  break;
                case "End":
                  next = items.length - 1;
                  break;
                default:
                  return;
              }
              event.preventDefault();
              const target = items[next];
              if (target) {
                setSelected(target.id);
                document.getElementById(`${prefix}-tab-${target.id}`)?.focus();
              }
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${prefix}-panel-${item.id}`}
          aria-labelledby={`${prefix}-tab-${item.id}`}
          hidden={active !== item.id}
          tabIndex={0}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
export type ArtworkProps = Omit<ComponentProps<"img">, "src" | "alt"> & {
  asset: AssetName;
  alt: string;
};
export function Artwork({
  asset,
  alt,
  className = "",
  loading = "lazy",
  ...props
}: ArtworkProps) {
  return (
    <img
      {...props}
      className={`c40-artwork ${className}`}
      src={artwork[asset]}
      alt={alt}
      loading={loading}
    />
  );
}
export type BannerProps = Omit<ArtworkProps, "asset"> & {
  theme?: "dark" | "light" | "transparent";
};
export function Banner({ theme = "dark", ...props }: BannerProps) {
  const asset =
    theme === "light"
      ? "Webbanner_Announcement_Lightmode.svg"
      : theme === "transparent"
        ? "Webbanner_Announcement_Transparency.svg"
        : "Webbanner_Announcement.svg";
  return <Artwork {...props} asset={asset} />;
}
export type PatternProps = ComponentProps<"div"> & { asset?: AssetName };
export function Pattern({
  asset = "Assets/Patterns/Pattern_Dots.svg",
  children,
  className = "",
  ...props
}: PatternProps) {
  return (
    <div {...props} className={`c40-pattern ${className}`}>
      <Artwork asset={asset} alt="" aria-hidden="true" />
      <div className="c40-pattern-content">{children}</div>
    </div>
  );
}
export type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "outline";
};
export function Button({
  type = "button",
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`c40-button c40-button--${variant} ${className}`}
      {...props}
    />
  );
}
