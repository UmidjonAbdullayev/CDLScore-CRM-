import { supabase } from './supabase';
import { CARRIER_POOL, pickDistinctSeeded, COMMENTS_HIGH, COMMENTS_MID, COMMENTS_LOW } from './commentPool';
import type { Flag } from './types';

export type SyntheticRpcComment = {
  company_name: string;
  comment: string;
  stars: number;
  source_type: string | null;
  tooltip_text: string | null;
};

function seededRand(seed: string, min: number, max: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  const norm = Math.abs(h) / 2147483648;
  return Math.floor(norm * (max - min + 1)) + min;
}

function pickDistinct<T>(arr: T[], count: number, seed: string): T[] {
  return pickDistinctSeeded(arr, count, seed);
}

function nameWords(n: string): string[] {
  return n.toLowerCase().trim().split(/\s+/).filter(Boolean);
}

export function buildSyntheticDriverMetrics(name: string) {
  const nameSeed = name.toLowerCase();
  const roll = seededRand(nameSeed + 'flagroll', 1, 100);
  const flag: Flag = roll <= 50 ? 'green' : roll <= 75 ? 'yellow' : 'red';

  const ranges =
    flag === 'green' ? { min: 80, max: 100, starMin: 42, starMax: 50 } :
    flag === 'yellow' ? { min: 50, max: 79, starMin: 30, starMax: 40 } :
    { min: 0, max: 49, starMin: 10, starMax: 28 };

  const reliability = seededRand(nameSeed + 'rel', ranges.min, ranges.max);
  const drugTest = seededRand(nameSeed + 'drug', ranges.min, ranges.max);
  const onTime = seededRand(nameSeed + 'ot', ranges.min, ranges.max);
  const score = Math.round((reliability + drugTest + onTime) / 3);
  const starsRaw = seededRand(nameSeed + 'stars', ranges.starMin, ranges.starMax) / 10;
  const displayName = name.trim().replace(/\b\w/g, l => l.toUpperCase());

  return { displayName, score, reliability, drugTest, onTime, flag, starsRaw };
}

function normalizeHeaderKey(k: string) {
  return k.toLowerCase().replace(/\s+/g, ' ').trim();
}

function getCol(row: Record<string, unknown>, names: string[]): unknown {
  const byNorm = new Map<string, string>();
  for (const key of Object.keys(row)) byNorm.set(normalizeHeaderKey(key), key);
  for (const name of names) {
    const orig = byNorm.get(normalizeHeaderKey(name));
    if (orig === undefined) continue;
    const v = row[orig];
    if (v === null || v === undefined) continue;
    if (typeof v === 'string' && v.trim() === '') continue;
    return v;
  }
  return undefined;
}

function rowFlagMatchesDriver(row: Record<string, unknown>, flag: Flag): boolean {
  const raw = getCol(row, ['flag type', 'flag_type', 'flag', 'type', 'tier', 'risk', 'color', 'status']);
  if (raw === undefined || raw === null || String(raw).trim() === '') return false;
  const s = String(raw).toLowerCase().trim();
  if (flag === 'green') return s === 'green' || s === 'g' || s === '1' || s.includes('green') || s.includes('cleared') || s.includes('safe');
  if (flag === 'yellow') return s === 'yellow' || s === 'y' || s === '2' || s.includes('yellow') || s.includes('check') || s.includes('amber');
  if (flag === 'red') return s === 'red' || s === 'r' || s === '3' || s.includes('red') || s.includes('high risk') || s.includes('risk');
  return false;
}

function parseStarsFromRow(value: unknown, score: number): number {
  const fallback = score >= 80 ? 5 : score >= 50 ? 4 : 3;
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(1, Math.min(5, Math.round(value)));
  if (value !== undefined && value !== null && String(value).trim() !== '') {
    const n = Number(String(value));
    if (Number.isFinite(n)) return Math.max(1, Math.min(5, Math.round(n)));
  }
  return fallback;
}

function commentFromRow(row: Record<string, unknown>): string {
  const v = getCol(row, ['comments', 'comment', 'carrier comment', 'carrier comments', 'review', 'text']);
  return v !== undefined ? String(v).trim() : '';
}

function sourceTextFromRow(row: Record<string, unknown>): string {
  const v = getCol(row, ['source type', 'source_type', 'source']);
  return v !== undefined ? String(v).trim() : '';
}

function isCdlDriverHistoryNoteSource(source: string): boolean {
  if (!source) return false;
  const n = source.toLowerCase().replace(/[—–\-]/g, ' ').replace(/\s+/g, ' ').trim();
  return n.includes('driver history note') && (n.includes('cdl') || n.includes('score'));
}

const SYNTHETIC_DATA_TABLES = ['synthetic driver data', 'synthetic_driver_data'] as const;

function normalizeRpcJsonArray(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) return data as Record<string, unknown>[];
  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data) as unknown;
      return Array.isArray(parsed) ? (parsed as Record<string, unknown>[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

async function fetchSyntheticDriverCsvRows(): Promise<Record<string, unknown>[]> {
  const { data: rpcData, error: rpcError } = await supabase.rpc('get_synthetic_driver_data_rows');
  if (!rpcError) {
    const fromRpc = normalizeRpcJsonArray(rpcData);
    if (fromRpc.length > 0) return fromRpc;
  }
  for (const table of SYNTHETIC_DATA_TABLES) {
    const { data, error } = await supabase.from(table).select('*');
    if (!error && data?.length) return data as Record<string, unknown>[];
  }
  return [];
}

function fallbackPoolComments(name: string, score: number): SyntheticRpcComment[] {
  const nameSeed = name.toLowerCase();
  const commentCount = seededRand(nameSeed + 'cnt', 2, 4);
  const pool = score >= 80 ? COMMENTS_HIGH : score >= 50 ? COMMENTS_MID : COMMENTS_LOW;
  const carriers = pickDistinct(CARRIER_POOL, commentCount, nameSeed + 'co');
  const commentTexts = pickDistinct(pool, commentCount, nameSeed + 'cm');
  const starMin = score >= 80 ? 4 : score >= 50 ? 3 : 1;
  const starMax = score >= 80 ? 5 : score >= 50 ? 4 : 2;
  return carriers.map((carrier, i) => ({
    company_name: carrier,
    comment: commentTexts[i] ?? pool[i % pool.length],
    stars: seededRand(nameSeed + 'cs' + i, starMin, starMax),
    source_type: null,
    tooltip_text: null,
  }));
}

async function buildCommentsFromSyntheticDriverDataTable(
  rawName: string,
  flag: Flag,
  score: number,
): Promise<SyntheticRpcComment[]> {
  const allRows = await fetchSyntheticDriverCsvRows();
  if (!allRows.length) return [];

  const withComments = allRows
    .filter(r => commentFromRow(r).length > 0)
    .sort((a, b) => String(getCol(a, ['id']) ?? '').localeCompare(String(getCol(b, ['id']) ?? ''), undefined, { numeric: true }));

  const flagMatched = withComments.filter(r => rowFlagMatchesDriver(r, flag));
  const pool = flagMatched.length ? flagMatched : withComments;
  if (!pool.length) return [];

  const nameSeed = rawName.toLowerCase();
  const cdlHistoryRows = pool.filter(r => isCdlDriverHistoryNoteSource(sourceTextFromRow(r)));
  const pastCarrierRows = pool.filter(r => !isCdlDriverHistoryNoteSource(sourceTextFromRow(r)));

  const rowToPayload = (row: Record<string, unknown>): SyntheticRpcComment => {
    const sourceRaw = getCol(row, ['source type', 'source_type', 'source']);
    const tooltipRaw = getCol(row, ['tooltip text', 'tooltip_text', 'tooltip']);
    const starsRaw = getCol(row, ['stars', 'star', 'rating']);
    return {
      company_name: 'CDL Score Network',
      comment: commentFromRow(row),
      stars: parseStarsFromRow(starsRaw, score),
      source_type: sourceRaw !== undefined ? String(sourceRaw).trim() || null : null,
      tooltip_text: tooltipRaw !== undefined ? String(tooltipRaw).trim() || null : null,
    };
  };

  const pickedRows: Record<string, unknown>[] = [];
  if (cdlHistoryRows.length > 0) {
    const one = pickDistinct(cdlHistoryRows, 1, nameSeed + 'cdlhist')[0];
    if (one) pickedRows.push(one);
  }
  const carrierPickCount = seededRand(nameSeed + 'cnt', 2, 4);
  if (pastCarrierRows.length > 0) {
    pickedRows.push(...pickDistinct(pastCarrierRows, Math.min(carrierPickCount, pastCarrierRows.length), nameSeed + 'pastcarr'));
  }
  return pickedRows.length ? pickedRows.map(rowToPayload) : [];
}

export async function persistSyntheticDriver(name: string): Promise<string | null> {
  const { displayName, score, reliability, drugTest, onTime, flag, starsRaw } = buildSyntheticDriverMetrics(name);
  const fromTable = await buildCommentsFromSyntheticDriverDataTable(name, flag, score);
  const comments: SyntheticRpcComment[] = fromTable.length ? fromTable : fallbackPoolComments(name, score);

  const { data, error } = await supabase.rpc('create_synthetic_driver', {
    p_full_name: displayName,
    p_score: score,
    p_reliability: reliability,
    p_drug_test: drugTest,
    p_on_time: onTime,
    p_flag: flag,
    p_stars: starsRaw,
    p_comments: comments,
  });

  if (error || !data) return null;
  return data as string;
}

export interface CdlDriverSearchHit {
  id: string;
  full_name: string;
  score: number | null;
  flag: Flag | null;
}

export async function searchCdlDrivers(query: string, limit = 12): Promise<CdlDriverSearchHit[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const { data } = await supabase
    .from('drivers')
    .select('id, full_name, score, flag')
    .ilike('full_name', `%${trimmed}%`)
    .order('full_name')
    .limit(limit);

  return (data ?? []) as CdlDriverSearchHit[];
}

/** Link an existing CDL Score profile only — never creates synthetic data. */
export async function linkExistingCdlDriverToCandidate(
  candidateId: string,
  driverId: string,
): Promise<boolean> {
  const { error } = await supabase
    .from('crm_candidates')
    .update({ cdl_driver_id: driverId, cdl_link_pending: false })
    .eq('id', candidateId);
  return !error;
}

export async function findExistingDriverId(fullName: string): Promise<string | null> {
  const trimmed = fullName.trim();
  if (!trimmed) return null;

  const { data } = await supabase
    .from('drivers')
    .select('id, full_name')
    .ilike('full_name', `%${trimmed}%`);

  if (!data?.length) return null;

  const lower = trimmed.toLowerCase();
  const exact = data.find(d => d.full_name.toLowerCase() === lower);
  if (exact) return exact.id;

  const qWords = nameWords(trimmed).sort().join(' ');
  const flipped = data.find(d => nameWords(d.full_name).sort().join(' ') === qWords);
  return flipped?.id ?? data[0]?.id ?? null;
}

/** Find existing CDL Score driver or create synthetic record — same logic as CDL Score search. */
export async function resolveOrCreateCdlDriver(fullName: string): Promise<string | null> {
  const existing = await findExistingDriverId(fullName);
  if (existing) return existing;
  return persistSyntheticDriver(fullName);
}

/** Create or find CDL driver and attach to a CRM candidate (slow path — run in background). */
export async function linkCdlDriverToCandidate(candidateId: string, fullName: string): Promise<boolean> {
  const driverId = await resolveOrCreateCdlDriver(fullName);
  if (!driverId) return false;
  const { error } = await supabase
    .from('crm_candidates')
    .update({ cdl_driver_id: driverId })
    .eq('id', candidateId);
  return !error;
}
