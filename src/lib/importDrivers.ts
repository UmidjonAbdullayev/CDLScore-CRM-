import * as XLSX from 'xlsx';

export interface ImportDriverRow {
  first_name: string;
  last_name: string;
  phone: string | null;
  email: string | null;
  cdl_class: string;
  state: string | null;
  dot_number: string | null;
  years_experience: number | null;
  endorsements: string | null;
  stage: string;
}

function normKey(k: string) {
  return k.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function getVal(row: Record<string, unknown>, keys: string[]): string {
  const map = new Map<string, string>();
  for (const key of Object.keys(row)) map.set(normKey(key), String(row[key] ?? '').trim());
  for (const k of keys) {
    const v = map.get(normKey(k));
    if (v) return v;
  }
  return '';
}

function parseName(row: Record<string, unknown>): { first: string; last: string } {
  const full = getVal(row, ['full_name', 'fullname', 'name', 'driver', 'driver_name']);
  if (full) {
    const parts = full.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return { first: parts[0], last: parts.slice(1).join(' ') };
    }
    return { first: full, last: '' };
  }
  const first = getVal(row, ['first_name', 'firstname', 'first', 'fname']);
  const last = getVal(row, ['last_name', 'lastname', 'last', 'lname', 'surname']);
  return { first, last };
}

function toStage(raw: string): string {
  const s = raw.toLowerCase().trim();
  if (!s) return 'lead';
  const map: Record<string, string> = {
    lead: 'lead', application: 'application', mvr: 'mvr', background: 'background',
    hired: 'hired', inactive: 'inactive', disqualified: 'disqualified',
  };
  for (const [k, v] of Object.entries(map)) {
    if (s.includes(k)) return v;
  }
  return 'lead';
}

export function rowsFromSheetData(rows: Record<string, unknown>[]): ImportDriverRow[] {
  const out: ImportDriverRow[] = [];
  for (const row of rows) {
    const { first, last } = parseName(row);
    if (!first && !last) continue;
    const yearsRaw = getVal(row, ['years_experience', 'experience', 'years', 'yoe']);
    const years = yearsRaw ? Number.parseInt(yearsRaw, 10) : null;
    out.push({
      first_name: first || 'Unknown',
      last_name: last || '',
      phone: getVal(row, ['phone', 'mobile', 'cell', 'telephone']) || null,
      email: getVal(row, ['email', 'e_mail']) || null,
      cdl_class: getVal(row, ['cdl_class', 'cdl', 'license_class']) || 'Class A',
      state: getVal(row, ['state', 'st', 'license_state']) || null,
      dot_number: getVal(row, ['dot_number', 'dot', 'dot#', 'dot_no']) || null,
      years_experience: Number.isFinite(years) ? years : null,
      endorsements: getVal(row, ['endorsements', 'endorsement']) || null,
      stage: toStage(getVal(row, ['stage', 'status', 'pipeline_stage'])),
    });
  }
  return out;
}

export async function parseImportFile(file: File): Promise<ImportDriverRow[]> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) {
    const text = await file.text();
    const wb = XLSX.read(text, { type: 'string' });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
    return rowsFromSheetData(rows);
  }
  if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array' });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
    return rowsFromSheetData(rows);
  }
  throw new Error('Use a .csv, .xlsx, or .xls file');
}

export const IMPORT_TEMPLATE_HEADERS = [
  'first_name', 'last_name', 'phone', 'email', 'cdl_class', 'state', 'dot_number', 'years_experience', 'endorsements', 'stage',
];

export function downloadImportTemplate() {
  const csv = `${IMPORT_TEMPLATE_HEADERS.join(',')}\nJohn,Doe,555-0100,john@example.com,Class A,TX,1234567,5,Hazmat,lead`;
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'cdlscore_crm_import_template.csv';
  a.click();
  URL.revokeObjectURL(url);
}
