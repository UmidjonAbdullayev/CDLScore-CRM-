/** Root font size in pixels — each slider step shifts all text by 1px from default. */
export const FONT_SIZE_DEFAULT = 14;
export const FONT_SIZE_MIN = 10;
export const FONT_SIZE_MAX = 24;

const STORAGE_KEY = 'cdlscore_crm_font_scale';

function clamp(px: number): number {
  return Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, Math.round(px)));
}

function legacyToPx(value: string): number | null {
  if (value === 'sm') return 12;
  if (value === 'md') return FONT_SIZE_DEFAULT;
  if (value === 'lg') return 16;
  if (value === 'xl') return 18;
  return null;
}

export function getStoredFontSizePx(): number {
  const v = localStorage.getItem(STORAGE_KEY);
  if (!v) return FONT_SIZE_DEFAULT;
  const legacy = legacyToPx(v);
  if (legacy != null) return legacy;
  const n = parseInt(v, 10);
  if (!Number.isNaN(n)) return clamp(n);
  return FONT_SIZE_DEFAULT;
}

/** Use in inline styles so they respect the text-size slider. */
export function scaledFont(px: number): string {
  return `calc(${px}px + var(--crm-font-delta, 0px))`;
}

export function applyFontSizePx(px: number) {
  const size = clamp(px);
  const root = document.documentElement;
  root.style.setProperty('--crm-font-px', String(size));
  root.style.removeProperty('font-size');
  root.setAttribute('data-font-size', String(size));
  localStorage.setItem(STORAGE_KEY, String(size));
}
