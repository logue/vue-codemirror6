import { IconJsdelivr, IconUnpkg, SvgWrapper } from '@rspress/core/theme';

const CDNS = {
  jsdelivr: { label: 'jsDelivr', icon: IconJsdelivr },
  unpkg: { label: 'unpkg', icon: IconUnpkg }
};

type CdnLabelProps = {
  /** CDN to display. */
  name: keyof typeof CDNS;
};

/**
 * Tab label with the CDN's icon, matching Rspress's `CdnTabs`.
 *
 * `CdnTabs` itself only outputs `<script src>` / `<link>` tags, but this package needs an import map
 * on a CDN, so the pages build the tabs with `Tabs` and use this label.
 */
export function CdnLabel({ name }: CdnLabelProps) {
  const { label, icon } = CDNS[name];

  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <SvgWrapper icon={icon} width="1em" height="1em" aria-hidden="true" />
      {label}
    </span>
  );
}
