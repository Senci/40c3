import { Badge, Banner, Icon, Panel, iconNames } from "../../../src";
import type { Theme } from "../../theme";
import { useSiteCopy } from "../../i18n";
import { CopyUsage } from "../../shared/copy-usage";

export function Foundations({ theme }: { theme: Theme }) {
  const t = useSiteCopy().kit.foundations;
  return (
    <section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
        </div>
        <Badge>{t.badge}</Badge>
      </div>
      <div className="foundation-grid">
        <Panel>
          <h3>{t.typeTitle}</h3>
          <p className="type-specimen">Model Citizens</p>
          <p>Hack Regular / Aa Bb 0123456789</p>
          <p>
            <strong>
              <u>{t.typeBold}</u>
            </strong>
          </p>
          <p className="muted">{t.typeNote}</p>
        </Panel>
        <Panel>
          <h3>{t.colorTitle}</h3>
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
          <p className="muted">{t.colorNote}</p>
        </Panel>
      </div>
      <h3 data-demo="Icon">{t.glyphs}</h3>
      <div className="button-row">
        {iconNames.map((name) => (
          <span className="c40-badge" key={name}>
            <Icon name={name} />
            {name}
          </span>
        ))}
      </div>
      <CopyUsage
        label={t.iconUsage}
        code={'<Icon name="terminal" label="Terminal" />'}
      />
      <p className="muted">{t.iconNote}</p>
      <h3 data-demo="Banner">{t.bannerTitle}</h3>
      <Banner theme={theme} alt={t.bannerAlt} />
      <CopyUsage
        label={t.bannerUsage}
        code={'<Banner theme="light" alt="40C3 Model Citizens" />'}
      />
      <p className="muted">{t.pdfNote}</p>
    </section>
  );
}
