import type { ComponentProps } from "react";
import { Icon, type IconName } from "./primitives";

export type CornerLinkProps = Omit<ComponentProps<"a">, "children"> & {
  href: string;
  /** Accessible name, e.g. "Source code on GitHub". */
  label: string;
  icon?: IconName;
  /** Short text along the fold, e.g. "SOURCE". */
  tag?: string;
};
/**
 * A folded page corner with a pixel-stepped edge that links somewhere (the classic
 * "fork me" corner, 40C3 style). Place it inside a positioned container; it peels on hover.
 */
export function CornerLink({
  label,
  icon = "github",
  tag = "SOURCE",
  className = "",
  ...props
}: CornerLinkProps) {
  return (
    <a
      {...props}
      className={`c40-corner ${className}`}
      aria-label={label}
      title={label}
    >
      <span className="c40-corner-fold" aria-hidden="true">
        <Icon name={icon} />
        <span className="c40-corner-tag">{tag}</span>
      </span>
    </a>
  );
}
