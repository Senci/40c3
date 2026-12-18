import { useId, type CSSProperties, type ReactNode } from "react";
import { ControlHead } from "./control";
import { Icon } from "../primitives";

export type OptionGridOption = {
  value: string;
  label: string;
  /** Thumbnail: a string is an image URL (decorative `<img alt="">`), anything else renders as is. */
  thumb?: ReactNode;
  disabled?: boolean;
};
type OptionGridBase = {
  label: string;
  options: readonly OptionGridOption[];
  /** Tile size in px; default 72 (56 on coarse pointers). */
  tile?: number;
  /** `"row"` is one horizontal scroll-snap strip; default `"grid"`. */
  layout?: "grid" | "row";
  hideLabel?: boolean;
  name?: string;
  className?: string;
};
export type OptionGridSingleProps = OptionGridBase & {
  multiple?: false;
  value: string;
  onChange: (value: string) => void;
  defaultValue?: string;
};
export type OptionGridMultipleProps = OptionGridBase & {
  multiple: true;
  value: readonly string[];
  onChange: (value: string[]) => void;
  defaultValue?: readonly string[];
};
export type OptionGridProps = OptionGridSingleProps | OptionGridMultipleProps;

const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((v) => b.includes(v));

/**
 * A visual picker: thumbnail tiles as native radios (one tab stop, arrows move) or,
 * with `multiple`, checkboxes. Each tile is named by its text label.
 */
export function OptionGrid(props: OptionGridProps) {
  const {
    label,
    options,
    tile,
    layout = "grid",
    hideLabel = false,
    name,
    className = "",
  } = props;
  const id = useId();
  const isOn = (v: string) =>
    props.multiple ? props.value.includes(v) : props.value === v;
  const toggle = (v: string) => {
    if (props.multiple)
      props.onChange(
        props.value.includes(v)
          ? props.value.filter((x) => x !== v)
          : [...props.value, v],
      );
    else props.onChange(v);
  };
  let reset: (() => void) | undefined;
  if (props.multiple) {
    const { defaultValue: d, value, onChange } = props;
    if (d && !sameSet(d, value)) reset = () => onChange([...d]);
  } else {
    const { defaultValue: d, value, onChange } = props;
    if (d !== undefined && d !== value) reset = () => onChange(d);
  }
  return (
    <fieldset
      aria-labelledby={`${id}-label`}
      className={`c40-optiongrid c40-optiongrid--${layout} ${className}`}
      style={tile ? ({ "--tile": `${tile}px` } as CSSProperties) : undefined}
    >
      <ControlHead
        label={label}
        id={`${id}-label`}
        hideLabel={hideLabel}
        onReset={reset}
      />
      <div className="c40-optiongrid-tiles">
        {options.map((o) => (
          <label
            key={o.value}
            className="c40-option"
            title={o.label}
            data-disabled={o.disabled ? "" : undefined}
          >
            <input
              type={props.multiple ? "checkbox" : "radio"}
              name={name ?? id}
              value={o.value}
              checked={isOn(o.value)}
              disabled={o.disabled}
              aria-label={o.label}
              onChange={() => toggle(o.value)}
            />
            <span className="c40-option-thumb" aria-hidden="true">
              {typeof o.thumb === "string" ? (
                <img src={o.thumb} alt="" loading="lazy" draggable={false} />
              ) : (
                o.thumb
              )}
            </span>
            <span className="c40-option-label">{o.label}</span>
            {props.multiple && (
              <span className="c40-option-check" aria-hidden="true">
                <Icon name="check" />
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
