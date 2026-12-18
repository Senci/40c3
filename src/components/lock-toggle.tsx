import { Icon } from "./primitives";
import { Tooltip, type TooltipPlacement } from "./tooltip";

/** Built-in strings of `LockToggle`; override per instance with `copy`. */
export const lockToggleCopy = {
  locked: "Locked: shuffle leaves it alone",
  unlocked: "Unlocked: fair game for the shuffle",
  mixed: "Partly locked: press to lock all of it",
};
export type LockToggleCopy = typeof lockToggleCopy;

export type LockToggleProps = {
  /** `"mixed"` (aria-pressed="mixed") for a group that is partly locked; pressing it locks all. */
  locked: boolean | "mixed";
  onChange: (locked: boolean) => void;
  /** Accessible name, constant across states, e.g. "Lock head". */
  label: string;
  /** `sm` = 24 px, `md` = 32 px (both 44 px on coarse pointers). Default `md`. */
  size?: "sm" | "md";
  /** Tooltip texts for both states. */
  copy?: Partial<LockToggleCopy>;
  /** Tooltip side; default `"top"`. */
  placement?: TooltipPlacement;
  disabled?: boolean;
  className?: string;
};

/**
 * A lock toggle (`aria-pressed`) for "keep this when shuffling": filled green with a
 * closed lock when locked, outlined with an open lock otherwise, with a tooltip that
 * says what the state means. `locked="mixed"` marks a partly locked group.
 */
export function LockToggle({
  locked,
  onChange,
  label,
  size = "md",
  copy,
  placement,
  disabled = false,
  className = "",
}: LockToggleProps) {
  const text = { ...lockToggleCopy, ...copy };
  return (
    <Tooltip
      content={
        locked === "mixed" ? text.mixed : locked ? text.locked : text.unlocked
      }
      {...(placement ? { placement } : {})}
    >
      <button
        type="button"
        className={`c40-lock c40-lock--${size} ${className}`}
        aria-label={label}
        aria-pressed={locked}
        disabled={disabled}
        onClick={() => onChange(locked !== true)}
      >
        <Icon name={locked === true ? "lock" : "lock-open"} />
      </button>
    </Tooltip>
  );
}
