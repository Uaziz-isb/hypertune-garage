export const DEFAULT_OG_IMAGE = '/images/hypertune_logo.webp';
export const DEFAULT_OG_IMAGE_ALT = 'HyperTune Garage Official Logo';

const W1280_RE =
  /ppf_hero|banner_engine|banner_dyno|body_repair_paint|rawalpindi_upcoming|g63_ceramic|porsche_studio|lc300_alignment/;
const W1000_RE =
  /ceramic_detailing|suspension_brakes|transmission_gearbox|vinyl_wrap|engine_overhaul/;

export function resolveOgImageMetadata(
  imagePathOrUrl: string,
  fallbackAlt?: string
): { width: number; height: number; alt: string } {
  const clean = (imagePathOrUrl || '').split(/[?#]/)[0];
  const file = clean.slice(clean.lastIndexOf('/') + 1);
  if (!file || file === 'hypertune_logo.webp') {
    return { width: 512, height: 512, alt: DEFAULT_OG_IMAGE_ALT };
  }
  const [width, height] = W1280_RE.test(file)
    ? [1280, 714]
    : W1000_RE.test(file)
      ? [1000, 558]
      : [960, 536];
  const alt = file.includes('hybrid_battery')
    ? 'Workshop technician bench-testing vehicle electronics'
    : file.includes('porsche_studio')
      ? 'Blue sports coupe inside HyperTune Garage studio bay'
      : (fallbackAlt || '').trim() || DEFAULT_OG_IMAGE_ALT;
  return { width, height, alt };
}
