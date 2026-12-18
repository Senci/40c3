import { Badge, Banner, Icon, Panel, iconNames } from "../../../src";
import type { Theme } from "../../theme";
import { CopyUsage } from "../../shared/copy-usage";

export function Foundations({ theme }: { theme: Theme }) {
  return (
    <section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">04 / FOUNDATIONS</p>
          <h2>A terminal. With personality.</h2>
        </div>
        <Badge>Guide v1.4</Badge>
      </div>
      <div className="foundation-grid">
        <Panel>
          <h3>Type with a point of view</h3>
          <p className="type-specimen">Model Citizens</p>
          <p>Hack Regular / Aa Bb 0123456789</p>
          <p>
            <strong>
              <u>Hack Bold / labels and subheadings</u>
            </strong>
          </p>
          <p className="muted">
            Local WOFF2 only. Jersey 10 for headings; Hack for readable,
            left-aligned text. The guide suggests .025em tracking and boxed
            headings.
          </p>
        </Panel>
        <Panel>
          <h3>Color is a signal, not a shortcut.</h3>
          <div className="swatches">
            {[
              ["B", "#031202"],
              ["A", "#DFEED5"],
              ["0", "#75B54B"],
              ["4", "#EB5D9D"],
              ["7", "#FAB93E"],
            ].map(([label, color]) => (
              <div key={label}>
                <span style={{ background: color }} />
                <code>
                  {label} / {color}
                </code>
              </div>
            ))}
          </div>
          <p className="muted">
            A/B text pairs reverse in light mode. Green actions keep dark text
            in both themes. States always have a written label.
          </p>
        </Panel>
      </div>
      <h3>Community UI glyphs / Lucide via Iconify</h3>
      <div className="button-row">
        {iconNames.map((name) => (
          <span className="c40-badge" key={name}>
            <Icon name={name} />
            {name}
          </span>
        ))}
      </div>
      <CopyUsage
        label="icon usage"
        code={'<Icon name="terminal" label="Terminal" />'}
      />
      <p className="muted">
        Offline subset from @iconify-json/lucide 1.2.166. ISC / Feather-derived
        MIT; see distributed licenses. Official Icons_Deco assets belong in the
        Graphics collection, not this set.
      </p>
      <h3>Official announcement banner</h3>
      <Banner theme={theme} alt="40C3 Model Citizens official announcement" />
      <CopyUsage
        label="banner usage"
        code={'<Banner theme="light" alt="40C3 Model Citizens" />'}
      />
      <p className="muted">
        PDF physical pages 3–4: type / sRGB. Pages 9–11: interfaces /
        accessibility. Pages 12–17: citizens, styling, patterns, decorations and
        logos. These components are community work, not endorsed by CCC.
      </p>
    </section>
  );
}
