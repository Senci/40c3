import { Fragment } from "react";
import { useSiteCopy } from "../../../i18n";
import type { PropRow } from "./entries";

/** `backticks` in the API notes become <code>; everything else stays text. */
export function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(`[^`]+`)/)
        .map((part, i) =>
          part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
            <code key={i}>{part.slice(1, -1)}</code>
          ) : (
            <Fragment key={i}>{part}</Fragment>
          ),
        )}
    </>
  );
}

/**
 * The props (or a hook's parameters and return fields) of one entry. A real
 * table; below ~36rem of card width every row folds into a stacked block.
 */
export function PropsTable({
  name,
  rows,
}: {
  name: string;
  rows: readonly PropRow[];
}) {
  const t = useSiteCopy().kit.components;
  return (
    <div className="cat-props-scroll">
      <table className="cat-props-table">
        <caption className="c40-visually-hidden">{t.propsOf(name)}</caption>
        <thead>
          <tr>
            <th scope="col">{t.columns.name}</th>
            <th scope="col">{t.columns.type}</th>
            <th scope="col">{t.columns.default}</th>
            <th scope="col">{t.columns.description}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">
                <code>{row.name}</code>
                {row.required && (
                  <span className="cat-required">{t.required}</span>
                )}
              </th>
              <td data-label={t.columns.type}>
                <code>{row.type}</code>
              </td>
              <td data-label={t.columns.default}>
                {row.default ? <code>{row.default}</code> : "–"}
              </td>
              <td data-label={t.columns.description} lang="en">
                <InlineCode text={row.description} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
