import { useId } from "react";
import { ControlHead } from "./control";
import { Icon, type IconName } from "../primitives";

export type SegmentedOption<T extends string = string> = {
  value: T;
  label: string;
  icon?: IconName;
  disabled?: boolean;
};
export type SegmentedControlProps<T extends string = string> = {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  defaultValue?: T;
  /** Visually hide the option labels (still announced, and shown as `title`). */
  iconOnly?: boolean;
  hideLabel?: boolean;
  size?: "sm" | "md";
  name?: string;
  className?: string;
};

/**
 * 2–5 mutually exclusive choices as native radios: one tab stop, arrows move and
 * select. The checked segment is filled and underlined, so state never relies on colour.
 */
export function SegmentedControl<T extends string = string>({
  label,
  options,
  value,
  onChange,
  defaultValue,
  iconOnly = false,
  hideLabel = false,
  size = "md",
  name,
  className = "",
}: SegmentedControlProps<T>) {
  const id = useId();
  const reset =
    defaultValue !== undefined && value !== defaultValue
      ? () => onChange(defaultValue)
      : undefined;
  return (
    <fieldset
      aria-labelledby={`${id}-label`}
      className={`c40-segmented c40-segmented--${size} ${className}`}
    >
      <ControlHead
        label={label}
        id={`${id}-label`}
        hideLabel={hideLabel}
        onReset={reset}
      />
      <div className="c40-segmented-row">
        {options.map((o) => (
          <label
            key={o.value}
            className="c40-segment"
            title={iconOnly ? o.label : undefined}
            data-disabled={o.disabled ? "" : undefined}
          >
            <input
              type="radio"
              name={name ?? id}
              value={o.value}
              checked={value === o.value}
              disabled={o.disabled}
              onChange={() => onChange(o.value)}
            />
            {o.icon && <Icon name={o.icon} />}
            <span className={iconOnly && o.icon ? "c40-visually-hidden" : ""}>
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
