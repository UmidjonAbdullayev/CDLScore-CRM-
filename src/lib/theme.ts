export type CrmTheme = 'light' | 'dark';

const STORAGE_KEY = 'cdlscore_theme';
const LEGACY_KEY = 'cdlscore_crm_theme';

function parseTheme(raw: string | null): CrmTheme {
  if (raw === 'dark' || raw === 'navy') return 'dark';
  if (raw === 'light' || raw === 'cdl-score') return 'light';
  return 'light';
}

export function getStoredTheme(): CrmTheme {
  return parseTheme(localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_KEY));
}

export function applyTheme(theme: CrmTheme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEY, theme);
  localStorage.setItem(LEGACY_KEY, theme === 'light' ? 'cdl-score' : 'navy');
}

export const THEME_OPTIONS: { id: CrmTheme; label: string; description: string }[] = [
  { id: 'light', label: 'Light', description: 'Bright workspace matching CDL Score day theme' },
  { id: 'dark', label: 'Night', description: 'Dark navy & gold — easier on the eyes in low light' },
];
