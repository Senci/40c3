import type { ReactNode } from "react";
import { IconButton } from "../primitives";
import { Tooltip } from "../tooltip";
import { en, useCopy } from "../../i18n";

/** English strings shared by every value control; set others with `LocaleProvider`. */
export const controlCopy = en.control;

export type ControlHeadProps = {
  label: string;
  /** Renders a `<label for>`; otherwise a `<span id>` for `aria-labelledby`. */
  htmlFor?: string;
  id?: string;
  hideLabel?: boolean;
  /** Shows the reset button and enables double-click-to-reset on the label. */
  onReset?: (() => void) | undefined;
  children?: ReactNode;
};

/**
 * The shared header row of every value control: a Hack Bold label, a 24 px reset
 * button while the value differs from its default, then any readout.
 */
export function ControlHead({
  label,
  htmlFor,
  id,
  hideLabel = false,
  onReset,
  children,
}: ControlHeadProps) {
  const t = useCopy("control");
  const className = `c40-ctl-label${hideLabel ? " c40-visually-hidden" : ""}`;
  const labelEl = htmlFor ? (
    <label
      id={id}
      htmlFor={htmlFor}
      className={className}
      onDoubleClick={onReset}
    >
      {label}
    </label>
  ) : (
    <span id={id} className={className} onDoubleClick={onReset}>
      {label}
    </span>
  );
  // a hidden label with nothing beside it needs no (empty) header row
  if (hideLabel && !onReset && children == null) return labelEl;
  return (
    <div className="c40-ctl-head">
      {labelEl}
      {onReset && (
        <Tooltip content={t.reset(label)}>
          <IconButton
            variant="outline"
            icon="rotate-ccw"
            label={t.reset(label)}
            className="c40-reset"
            onClick={onReset}
          />
        </Tooltip>
      )}
      {children}
    </div>
  );
}
/** Keys that change a range-like value (used to fire `onChangeEnd` on key-up). */
export const VALUE_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);
