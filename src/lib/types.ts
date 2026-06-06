export type CrmStageKey =
  | 'lead' | 'application' | 'mvr' | 'background' | 'drug_ordered' | 'drug_ongoing'
  | 'drug_passed' | 'drug_failed' | 'flight_booked' | 'orientation' | 'orientation_pass'
  | 'road_test' | 'road_pass' | 'docs_pending' | 'pre_hire' | 'hired' | 'inactive' | 'disqualified';

export type Flag = 'green' | 'yellow' | 'red';

export interface CrmUser {
  id: string;
  user_id: string;
  company_id: string;
  full_name: string;
  role: 'admin' | 'recruiter';
  is_active: boolean;
}

export interface CrmTeamMember {
  id: string;
  full_name: string;
  role: string;
}

export interface CrmTeamStat {
  assignee_id: string;
  assignee_name: string;
  total: number;
  completed: number;
  pending: number;
}

export type CrmTaskStatus = 'open' | 'completed' | 'cancelled';
export type CrmTaskPriority = 'low' | 'normal' | 'high';

export interface CrmTask {
  id: string;
  company_id: string;
  title: string;
  description: string | null;
  assignee_id: string;
  created_by_id: string;
  candidate_id: string | null;
  status: CrmTaskStatus;
  priority: CrmTaskPriority;
  due_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  assignee?: { full_name: string } | null;
  created_by?: { full_name: string } | null;
  candidate?: { first_name: string; last_name: string; full_name: string } | null;
}

export interface CrmAssignment {
  id: string;
  company_id: string;
  candidate_id: string;
  assignee_id: string;
  assigned_by_id: string;
  instructions: string | null;
  status: 'pending' | 'completed';
  completion_note: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  candidate?: {
    id: string;
    first_name: string;
    last_name: string;
    stage: CrmStageKey;
    phone: string | null;
    email: string | null;
  } | null;
  assignee?: { full_name: string } | null;
  assigned_by?: { full_name: string } | null;
}

export interface CrmCandidate {
  id: string;
  company_id: string;
  cdl_driver_id: string | null;
  cdl_link_pending?: boolean;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  cdl_class: string;
  state: string | null;
  dot_number: string | null;
  years_experience: number | null;
  endorsements: string | null;
  source: string | null;
  stage: CrmStageKey;
  drug_status: string;
  avatar_color: string | null;
  created_at: string;
  updated_at: string;
  cdl_score?: number | null;
  cdl_flag?: Flag | null;
  reliability_pct?: number | null;
  drug_test_pct?: number | null;
  on_time_pct?: number | null;
}

/** Table/list row — loaded in pages; full profile fetched on drawer open. */
export type CrmDriverListRow = Pick<
  CrmCandidate,
  | 'id'
  | 'company_id'
  | 'first_name'
  | 'last_name'
  | 'full_name'
  | 'phone'
  | 'cdl_class'
  | 'state'
  | 'dot_number'
  | 'stage'
  | 'source'
  | 'avatar_color'
  | 'created_at'
  | 'cdl_driver_id'
  | 'cdl_link_pending'
  | 'cdl_score'
  | 'cdl_flag'
  | 'updated_at'
> & {
  assignee_id?: string | null;
  assignee_name?: string | null;
  archived_at?: string | null;
};

export type DriverStageFilter = 'all' | 'active' | 'pipeline' | 'hired' | 'alerts' | 'archived' | CrmStageKey;
export type DriverSourceFilter = 'all' | 'manual' | 'imported';
export type DriverFollowUpFilter = 'all' | 'upcoming' | 'past' | 'none';
export type DriverSortBy = 'updated_desc' | 'updated_asc' | 'created_desc' | 'created_asc';

export interface CrmDriversPage {
  rows: CrmDriverListRow[];
  total_count: number;
  manual_count: number;
  imported_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface CrmDashboardStats {
  total: number;
  pipeline: number;
  hired: number;
  drug_tests: number;
  avg_score: number;
  alerts: number;
  manual_count: number;
  imported_count: number;
  upcoming: Array<Pick<CrmCandidate, 'id' | 'first_name' | 'last_name' | 'stage' | 'cdl_class' | 'state' | 'created_at'>>;
  pipeline_candidates: Array<Pick<CrmCandidate, 'id' | 'first_name' | 'last_name' | 'stage' | 'cdl_class' | 'state' | 'created_at'>>;
  stage_counts: Record<string, number>;
}

export interface CrmNote {
  id: string;
  candidate_id: string;
  author_id: string | null;
  author_name: string;
  content: string;
  created_at: string;
}

export interface CrmTimelineEvent {
  id: string;
  candidate_id: string;
  label: string;
  event_date: string | null;
  color: string | null;
  is_done: boolean;
  note: string | null;
  sort_order: number;
}

export interface CrmActivity {
  id: string;
  company_id: string;
  icon: string;
  icon_color: string;
  message: string;
  created_at: string;
}

export type CrmFollowUpStatus = 'pending' | 'completed' | 'cancelled';

export interface CrmFollowUp {
  id: string;
  company_id: string;
  candidate_id: string;
  assignee_id: string;
  created_by_id: string;
  title: string;
  notes: string | null;
  follow_up_at: string;
  status: CrmFollowUpStatus;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  candidate?: { id: string; full_name: string; first_name: string; last_name: string; stage: CrmStageKey } | null;
  assignee?: { full_name: string } | null;
}

export interface CrmCandidateAttachment {
  id: string;
  company_id: string;
  candidate_id: string;
  label: string;
  file_name: string;
  storage_path: string;
  mime_type: string | null;
  file_size: number | null;
  uploaded_by_id: string;
  created_at: string;
}

export interface CrmLeaderboardRow {
  recruiter_id: string;
  recruiter_name: string;
  assigned_total: number;
  assigned_open: number;
  assigned_done: number;
  hired: number;
  lead: number;
  application: number;
  screening: number;
  drug: number;
  orientation: number;
  pre_hire: number;
  inactive: number;
}

export interface CdlDriverLookup {
  id: string;
  full_name: string;
  score: number;
  flag: Flag;
}
