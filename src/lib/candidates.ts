import { supabase } from './supabase';
import type {
  CrmCandidate,
  CrmDashboardStats,
  CrmDriverListRow,
  CrmDriversPage,
  DriverFollowUpFilter,
  DriverSortBy,
  DriverSourceFilter,
  DriverStageFilter,
} from './types';

export type { CrmDriversPage };

export const DRIVER_PAGE_SIZE = 100;

export interface DriverListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  stageFilter?: DriverStageFilter;
  sourceFilter?: DriverSourceFilter;
  followUpFilter?: DriverFollowUpFilter;
  sortBy?: DriverSortBy;
  unassignedOnly?: boolean;
}

export function isImportedCandidate(c: { source: string | null }) {
  return c.source === 'CSV Import';
}

function parseDriversPage(data: unknown): CrmDriversPage {
  const d = (data ?? {}) as Record<string, unknown>;
  return {
    rows: (d.rows as CrmDriverListRow[]) ?? [],
    total_count: Number(d.total_count ?? 0),
    manual_count: Number(d.manual_count ?? 0),
    imported_count: Number(d.imported_count ?? 0),
    page: Number(d.page ?? 0),
    page_size: Number(d.page_size ?? DRIVER_PAGE_SIZE),
    total_pages: Number(d.total_pages ?? 0),
  };
}

export async function fetchDriverPage(query: DriverListQuery = {}): Promise<CrmDriversPage> {
  const { data, error } = await supabase.rpc('crm_list_candidates', {
    p_page: query.page ?? 0,
    p_page_size: query.pageSize ?? DRIVER_PAGE_SIZE,
    p_search: query.search ?? '',
    p_stage_filter: query.stageFilter ?? 'all',
    p_source_filter: query.sourceFilter ?? 'all',
    p_follow_up_filter: query.followUpFilter ?? 'all',
    p_sort: query.sortBy ?? 'updated_desc',
    p_unassigned_only: query.unassignedOnly ?? false,
  });
  if (error) throw error;
  return parseDriversPage(data);
}

export async function fetchCandidateById(id: string): Promise<CrmCandidate | null> {
  const { data, error } = await supabase.rpc('crm_get_candidate', { p_candidate_id: id });
  if (error) throw error;
  if (!data) return null;
  return data as CrmCandidate;
}

export async function fetchDashboardStats(): Promise<CrmDashboardStats> {
  const { data, error } = await supabase.rpc('crm_dashboard_stats');
  if (error) throw error;
  const d = (data ?? {}) as Record<string, unknown>;
  return {
    total: Number(d.total ?? 0),
    pipeline: Number(d.pipeline ?? 0),
    hired: Number(d.hired ?? 0),
    drug_tests: Number(d.drug_tests ?? 0),
    avg_score: Number(d.avg_score ?? 0),
    alerts: Number(d.alerts ?? 0),
    manual_count: Number(d.manual_count ?? 0),
    imported_count: Number(d.imported_count ?? 0),
    upcoming: (d.upcoming as CrmDashboardStats['upcoming']) ?? [],
    pipeline_candidates: (d.pipeline_candidates as CrmDashboardStats['pipeline_candidates']) ?? [],
    stage_counts: (d.stage_counts as Record<string, number>) ?? {},
  };
}

/** Lightweight options for task/follow-up/assign dropdowns. */
export async function fetchDriverOptions(search = '', limit = 50): Promise<CrmDriverListRow[]> {
  const page = await fetchDriverPage({
    page: 0,
    pageSize: limit,
    search,
    stageFilter: 'all',
    sourceFilter: 'all',
  });
  return page.rows;
}

