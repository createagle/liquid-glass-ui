import { generateOGImage } from 'fumadocs-ui/og';

import { BRAND_LOGO_PALETTES, renderBrandLogoSvg } from '@/lib/brand-logo';
import { appName } from '@/lib/shared';

const palette = BRAND_LOGO_PALETTES.blue.dark;
const logo = `data:image/svg+xml;base64,${Buffer.from(
  renderBrandLogoSvg(palette, { size: 128 })
).toString('base64')}`;

/** Four lines fit on the card. */
const DESCRIPTION_LIMIT = 140;

function truncate(text: string): string {
  if (text.length <= DESCRIPTION_LIMIT) return text;
  const cut = text.slice(0, DESCRIPTION_LIMIT);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,.;:(—-]+$/, '')}…`;
}

/** 1200 × 630 share card in the brand colors. */
export function brandOgImage({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return generateOGImage({
    title,
    description: description && truncate(description),
    site: appName,
    icon: <img src={logo} width={64} height={64} alt="" />,
    primaryColor: 'rgba(10,132,255,0.45)',
    primaryTextColor: palette.from,
  });
}
