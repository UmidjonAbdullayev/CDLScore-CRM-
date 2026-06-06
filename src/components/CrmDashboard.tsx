import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase, CDL_SCORE_URL } from '../lib/supabase';
import type {
  CrmUser, CrmCandidate, CrmNote, CrmTimelineEvent, CrmActivity, CrmAssignment,
  CrmTeamMember, CrmTeamStat, CrmTask, CrmFollowUp, CrmCandidateAttachment, CrmLeaderboardRow,
  CrmDriverListRow, CrmDashboardStats, DriverFollowUpFilter, DriverSortBy, DriverSourceFilter, DriverStageFilter,
} from '../lib/types';
import type { CrmView } from '../lib/views';
import type { CrmTheme } from '../lib/theme';
import { getStoredTheme, applyTheme } from '../lib/theme';
import { applyFontSizePx, getStoredFontSizePx } from '../lib/fontScale';
import type { DriverContactPatch } from './DriverContactEditor';
import { RecruiterDriverPage } from './RecruiterDriverPage';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { StatsGrid } from './StatsGrid';
import { Pipeline } from './Pipeline';
import { DriverTable } from './DriverTable';
import { RightColumn } from './RightColumn';
import { DriverDrawer } from './DriverDrawer';
import { AddDriverModal } from './AddDriverModal';
import { CrmViews } from './CrmViews';
import { AssignmentsView } from './AssignmentsView';
import { TasksView } from './TasksView';
import { FollowUpsView } from './FollowUpsView';
import { NotificationsView } from './NotificationsView';
import { LeaderboardView } from './LeaderboardView';
import { ImportDriversModal } from './ImportDriversModal';
import { buildNotifications } from '../lib/notifications';
import { Toast } from './Toast';
import { getStage } from '../lib/stages';
import {
  DRIVER_PAGE_SIZE,
  fetchCandidateById,
  fetchDashboardStats,
  fetchDriverOptions,
  fetchDriverPage,
} from '../lib/candidates';
import { useDebouncedValue } from '../lib/useDebouncedValue';
import { findExistingDriverId, linkCdlDriverToCandidate, linkExistingCdlDriverToCandidate } from '../lib/syntheticDriver';
import type { ImportDriverRow } from '../lib/importDrivers';

interface Props {
  crmUser: CrmUser;
  onSignOut: () => void;
}

export function CrmDashboard({ crmUser, onSignOut }: Props) {
  const [driverRows, setDriverRows] = useState<CrmDriverListRow[]>([]);
  const [driverPage, setDriverPage] = useState(0);
  const [driverTotal, setDriverTotal] = useState(0);
  const [driverTotalPages, setDriverTotalPages] = useState(0);
  const [driversLoading, setDriversLoading] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<CrmDashboardStats | null>(null);
  const [appLoading, setAppLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<CrmCandidate | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [pickerDrivers, setPickerDrivers] = useState<CrmDriverListRow[]>([]);
  const [activities, setActivities] = useState<CrmActivity[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [filter, setFilter] = useState<DriverStageFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<DriverSourceFilter>('all');
  const [followUpFilter, setFollowUpFilter] = useState<DriverFollowUpFilter>('all');
  const [sortBy, setSortBy] = useState<DriverSortBy>('updated_desc');
  const [pipelineOpen, setPipelineOpen] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notes, setNotes] = useState<CrmNote[]>([]);
  const [timeline, setTimeline] = useState<CrmTimelineEvent[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState('');
  const [activeView, setActiveView] = useState<CrmView>(crmUser.role === 'admin' ? 'dashboard' : 'drivers');
  const [theme, setTheme] = useState<CrmTheme>(() => getStoredTheme());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [fontSizePx, setFontSizePx] = useState(() => getStoredFontSizePx());
  const [recruiterDriverNav, setRecruiterDriverNav] = useState<{ ids: string[]; index: number } | null>(null);
  const [selectedDriverIds, setSelectedDriverIds] = useState<Set<string>>(new Set());
  const [bulkBarAssigneeId, setBulkBarAssigneeId] = useState('');
  const [assignments, setAssignments] = useState<CrmAssignment[]>([]);
  const [teamStats, setTeamStats] = useState<CrmTeamStat[]>([]);
  const [recruiters, setRecruiters] = useState<CrmTeamMember[]>([]);
  const [crmTasks, setCrmTasks] = useState<CrmTask[]>([]);
  const [showImportModal, setShowImportModal] = useState(false);
  const [followUps, setFollowUps] = useState<CrmFollowUp[]>([]);
  const [drawerFollowUps, setDrawerFollowUps] = useState<CrmFollowUp[]>([]);
  const [attachments, setAttachments] = useState<CrmCandidateAttachment[]>([]);
  const [leaderboard, setLeaderboard] = useState<CrmLeaderboardRow[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [dismissedKeys, setDismissedKeys] = useState<Set<string>>(new Set());

  const isAdmin = crmUser.role === 'admin';

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle('crm-nav-open', sidebarOpen);
    return () => document.body.classList.remove('crm-nav-open');
  }, [sidebarOpen]);

  useEffect(() => {
    applyFontSizePx(fontSizePx);
  }, [fontSizePx]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const fetchStats = useCallback(async () => {
    try {
      const stats = await fetchDashboardStats();
      setDashboardStats(stats);
    } catch {
      showToast('Failed to load dashboard stats');
    }
  }, []);

  const fetchDriverList = useCallback(async () => {
    setDriversLoading(true);
    try {
      const archivedList = activeView === 'archived';
      const page = await fetchDriverPage({
        page: driverPage,
        pageSize: DRIVER_PAGE_SIZE,
        search: debouncedSearch,
        stageFilter: archivedList ? 'archived' : filter,
        sourceFilter: archivedList ? 'all' : sourceFilter,
        followUpFilter: archivedList ? 'all' : followUpFilter,
        sortBy,
      });
      setDriverRows(page.rows);
      setDriverTotal(page.total_count);
      setDriverTotalPages(page.total_pages);
    } catch {
      showToast('Failed to load drivers');
    }
    setDriversLoading(false);
  }, [activeView, driverPage, debouncedSearch, filter, sourceFilter, followUpFilter, sortBy]);

  const fetchActivities = useCallback(async () => {
    const { data } = await supabase
      .from('crm_activity')
      .select('*')
      .eq('company_id', crmUser.company_id)
      .order('created_at', { ascending: false })
      .limit(8);
    if (data) setActivities(data as CrmActivity[]);
  }, [crmUser.company_id]);

  const fetchAssignments = useCallback(async () => {
    let q = supabase
      .from('crm_assignments')
      .select(`
        *,
        candidate:crm_candidates(id, first_name, last_name, stage, phone, email),
        assignee:crm_users!assignee_id(full_name),
        assigned_by:crm_users!assigned_by_id(full_name)
      `)
      .eq('company_id', crmUser.company_id)
      .order('created_at', { ascending: false });

    if (crmUser.role !== 'admin') {
      q = q.eq('assignee_id', crmUser.id);
    }

    const { data, error } = await q;
    if (!error && data) setAssignments(data as CrmAssignment[]);
  }, [crmUser.company_id, crmUser.id, crmUser.role]);

  const fetchTeamData = useCallback(async () => {
    const teamRes = await supabase
      .from('crm_users')
      .select('id, full_name, role')
      .eq('company_id', crmUser.company_id)
      .eq('is_active', true)
      .eq('role', 'recruiter')
      .order('full_name');
    if (teamRes.data) setRecruiters(teamRes.data as CrmTeamMember[]);

    if (crmUser.role !== 'admin') return;
    const { data: statsRes } = await supabase.rpc('crm_assignment_team_stats');
    if (statsRes) setTeamStats(statsRes as CrmTeamStat[]);
  }, [crmUser.company_id, crmUser.role]);

  const fetchTasks = useCallback(async () => {
    let q = supabase
      .from('crm_tasks')
      .select(`
        *,
        assignee:crm_users!assignee_id(full_name),
        created_by:crm_users!created_by_id(full_name),
        candidate:crm_candidates(first_name, last_name, full_name)
      `)
      .eq('company_id', crmUser.company_id)
      .order('due_at', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (crmUser.role !== 'admin') {
      q = q.eq('assignee_id', crmUser.id);
    }

    const { data, error } = await q;
    if (!error && data) setCrmTasks(data as CrmTask[]);
  }, [crmUser.company_id, crmUser.id, crmUser.role]);

  const fetchFollowUps = useCallback(async () => {
    let q = supabase
      .from('crm_follow_ups')
      .select(`
        *,
        candidate:crm_candidates(id, first_name, last_name, full_name, stage),
        assignee:crm_users!assignee_id(full_name)
      `)
      .eq('company_id', crmUser.company_id)
      .order('follow_up_at', { ascending: true });
    if (!isAdmin) q = q.eq('assignee_id', crmUser.id);
    const { data } = await q;
    if (data) setFollowUps(data as CrmFollowUp[]);
  }, [crmUser.company_id, crmUser.id, isAdmin]);

  const fetchDismissals = useCallback(async () => {
    const { data } = await supabase
      .from('crm_notification_dismissals')
      .select('notification_key')
      .eq('crm_user_id', crmUser.id);
    if (data) setDismissedKeys(new Set(data.map((d: { notification_key: string }) => d.notification_key)));
  }, [crmUser.id]);

  const fetchLeaderboard = useCallback(async () => {
    setLeaderboardLoading(true);
    const { data } = await supabase.rpc('crm_recruiter_leaderboard');
    if (data) setLeaderboard(data as CrmLeaderboardRow[]);
    setLeaderboardLoading(false);
  }, []);

  const loadDrawerFollowUps = useCallback(async (candidateId: string) => {
    const { data, error } = await supabase
      .from('crm_follow_ups')
      .select('*')
      .eq('candidate_id', candidateId)
      .order('follow_up_at', { ascending: true });
    if (error) {
      showToast(`Follow-ups: ${error.message}`);
      setDrawerFollowUps([]);
      return;
    }
    setDrawerFollowUps((data as CrmFollowUp[]) ?? []);
  }, []);

  const autoConfirmAssignment = useCallback(async (candidateId: string, note: string) => {
    const { data, error } = await supabase.rpc('crm_auto_confirm_assignment_for_candidate', {
      p_candidate_id: candidateId,
      p_note: note,
    });
    if (error) return;
    if (data) {
      fetchAssignments();
      if (isAdmin) fetchTeamData();
    }
  }, [fetchAssignments, fetchTeamData, isAdmin]);

  const loadAttachments = useCallback(async (candidateId: string) => {
    const { data, error } = await supabase
      .from('crm_candidate_attachments')
      .select('*')
      .eq('candidate_id', candidateId)
      .order('created_at', { ascending: false });
    if (error) {
      showToast(`Attachments: ${error.message}`);
      return;
    }
    setAttachments((data as CrmCandidateAttachment[]) ?? []);
  }, []);

  useEffect(() => {
    Promise.all([
      fetchStats(),
      fetchActivities(),
      fetchAssignments(),
      fetchTeamData(),
      fetchTasks(),
      fetchFollowUps(),
      fetchDismissals(),
    ]).finally(() => setAppLoading(false));
  }, [fetchStats, fetchActivities, fetchAssignments, fetchTeamData, fetchTasks, fetchFollowUps, fetchDismissals]);

  useEffect(() => {
    setDriverPage(0);
    setSelectedDriverIds(new Set());
  }, [debouncedSearch, filter, sourceFilter, followUpFilter, sortBy, activeView]);

  useEffect(() => {
    if (!['dashboard', 'drivers', 'archived'].includes(activeView)) return;
    fetchDriverList();
  }, [activeView, fetchDriverList]);

  useEffect(() => {
    if (['tasks', 'followups', 'assignments'].includes(activeView)) {
      fetchDriverOptions('', 100).then(setPickerDrivers).catch(() => setPickerDrivers([]));
    }
  }, [activeView]);

  useEffect(() => {
    if (activeView === 'assignments') {
      fetchAssignments();
      fetchTeamData();
    }
    if (activeView === 'tasks') fetchTasks();
    if (activeView === 'followups') fetchFollowUps();
    if (activeView === 'notifications') {
      fetchTasks();
      fetchAssignments();
      fetchFollowUps();
      fetchDismissals();
    }
    if (activeView === 'leaderboard') fetchLeaderboard();
  }, [activeView, fetchAssignments, fetchTeamData, fetchTasks, fetchFollowUps, fetchDismissals, fetchLeaderboard]);

  useEffect(() => {
    if (selectedId) {
      loadAttachments(selectedId);
      loadDrawerFollowUps(selectedId);
    } else {
      setAttachments([]);
      setDrawerFollowUps([]);
    }
  }, [selectedId, loadAttachments, loadDrawerFollowUps]);

  const refreshAfterMutation = useCallback(async () => {
    await Promise.all([fetchStats(), fetchDriverList()]);
  }, [fetchStats, fetchDriverList]);

  const loadCandidateDetails = async (id: string, preview?: CrmDriverListRow | null) => {
    const [notesRes, tlRes] = await Promise.all([
      supabase.from('crm_candidate_notes').select('*').eq('candidate_id', id).order('created_at', { ascending: false }),
      supabase.from('crm_timeline_events').select('*').eq('candidate_id', id).order('sort_order', { ascending: true }),
    ]);
    if (notesRes.error) showToast(`Notes: ${notesRes.error.message}`);
    if (tlRes.error) showToast(`Timeline: ${tlRes.error.message}`);
    setNotes((notesRes.data as CrmNote[]) ?? []);

    let events = (tlRes.data as CrmTimelineEvent[]) ?? [];
    if (events.length === 0) {
      const c = preview ?? selectedCandidate;
      const st = getStage((c?.stage ?? 'lead') as CrmCandidate['stage']);
      const { data: seeded, error: seedErr } = await supabase
        .from('crm_timeline_events')
        .insert({
          candidate_id: id,
          label: c?.source === 'CSV Import' ? 'Imported to CRM' : `Added as ${st.label}`,
          event_date: c?.created_at
            ? new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          color: st.color,
          is_done: true,
          sort_order: 0,
        })
        .select('*')
        .single();
      if (!seedErr && seeded) events = [seeded as CrmTimelineEvent];
    }
    setTimeline(events);
  };

  const openDrawer = async (id: string) => {
    const preview = driverRows.find(c => c.id === id);
    setSelectedId(id);
    setDrawerLoading(true);
    setSelectedCandidate(null);
    const detail = await fetchCandidateById(id);
    setDrawerLoading(false);
    if (!detail) {
      showToast('Could not load driver profile');
      setSelectedId(null);
      return;
    }
    setSelectedCandidate(detail);
    loadCandidateDetails(id, preview ?? null);
    loadAttachments(id);
    loadDrawerFollowUps(id);
  };

  const stats = useMemo(() => ({
    total: dashboardStats?.total ?? 0,
    pipeline: dashboardStats?.pipeline ?? 0,
    hired: dashboardStats?.hired ?? 0,
    drugTests: dashboardStats?.drug_tests ?? 0,
    avgScore: dashboardStats?.avg_score ?? 0,
  }), [dashboardStats]);

  const alertCount = dashboardStats?.alerts ?? 0;
  const driverCount = dashboardStats?.total ?? 0;

  const assignmentPendingCount = useMemo(() => {
    if (crmUser.role === 'admin') {
      return assignments.filter(a => a.status === 'pending').length;
    }
    return assignments.filter(a => a.status === 'pending' && a.assignee_id === crmUser.id).length;
  }, [assignments, crmUser.id, crmUser.role]);

  const assignLead = async (candidateId: string, assigneeId: string, instructions: string) => {
    const { error } = await supabase.from('crm_assignments').insert({
      company_id: crmUser.company_id,
      candidate_id: candidateId,
      assignee_id: assigneeId,
      assigned_by_id: crmUser.id,
      instructions: instructions || null,
    });
    if (error) {
      showToast(error.message);
      return false;
    }
    const c = pickerDrivers.find(x => x.id === candidateId);
    const r = recruiters.find(x => x.id === assigneeId);
    await logActivity(`Assigned ${c?.full_name ?? 'lead'} to ${r?.full_name ?? 'recruiter'}`, 'ti-clipboard-check', '#a855f7');
    showToast('Lead assigned');
    fetchAssignments();
    fetchTeamData();
    return true;
  };


  const bulkAssign = async (candidateIds: string[], assigneeId: string, instructions: string) => {
    const rows = candidateIds.map(candidate_id => ({
      company_id: crmUser.company_id,
      candidate_id,
      assignee_id: assigneeId,
      assigned_by_id: crmUser.id,
      instructions: instructions || null,
    }));
    let inserted = 0;
    for (let i = 0; i < rows.length; i += 80) {
      const { error } = await supabase.from('crm_assignments').insert(rows.slice(i, i + 80));
      if (error) {
        showToast(error.message);
        return inserted;
      }
      inserted += Math.min(80, rows.length - i);
    }
    const r = recruiters.find(x => x.id === assigneeId);
    await logActivity(`Bulk assigned ${inserted} leads to ${r?.full_name ?? 'recruiter'}`, 'ti-clipboard-check', '#a855f7');
    showToast(`Assigned ${inserted} leads`);
    fetchAssignments();
    fetchTeamData();
    return inserted;
  };

  const linkCdlDriver = async (candidateId: string, driverId: string) => {
    const ok = await linkExistingCdlDriverToCandidate(candidateId, driverId);
    if (!ok) {
      showToast('Could not link CDL Score profile');
      return false;
    }
    showToast('CDL Score profile linked');
    await refreshAfterMutation();
    if (selectedId === candidateId) {
      const detail = await fetchCandidateById(candidateId);
      if (detail) setSelectedCandidate(detail);
    }
    return true;
  };

  const importDrivers = async (rows: ImportDriverRow[]) => {
    const colors = ['#22c55e', '#a855f7', '#f97316', '#3b82f6', '#14b8a6'];
    const payloads = rows.map((r, i) => ({
      company_id: crmUser.company_id,
      created_by: crmUser.user_id,
      first_name: r.first_name,
      last_name: r.last_name,
      phone: r.phone,
      email: r.email,
      cdl_class: r.cdl_class,
      state: r.state,
      dot_number: r.dot_number,
      years_experience: r.years_experience,
      endorsements: r.endorsements,
      stage: r.stage,
      source: 'CSV Import',
      drug_status: 'Not Started',
      avatar_color: colors[i % colors.length],
      cdl_driver_id: null,
      cdl_link_pending: true,
    }));

    let count = 0;
    for (let i = 0; i < payloads.length; i += 50) {
      const { error } = await supabase.from('crm_candidates').insert(payloads.slice(i, i + 50));
      if (error) {
        showToast(error.message);
        return count;
      }
      count += Math.min(50, payloads.length - i);
    }
    await logActivity(`Imported ${count} drivers from file`, 'ti-upload', '#3b82f6');
    showToast(`Imported ${count} drivers — search CDL Score on each row to load specs`);
    await refreshAfterMutation();
    return count;
  };

  const createTask = async (data: {
    title: string;
    description: string;
    assignee_id: string;
    candidate_id: string | null;
    priority: 'low' | 'normal' | 'high';
    due_at: string | null;
  }) => {
    const { error } = await supabase.from('crm_tasks').insert({
      company_id: crmUser.company_id,
      title: data.title,
      description: data.description || null,
      assignee_id: data.assignee_id,
      created_by_id: crmUser.id,
      candidate_id: data.candidate_id,
      priority: data.priority,
      due_at: data.due_at,
    });
    if (error) {
      showToast(error.message);
      return false;
    }
    showToast('Task created');
    fetchTasks();
    return true;
  };

  const completeTask = async (taskId: string) => {
    const { error } = await supabase
      .from('crm_tasks')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', taskId);
    if (error) {
      showToast('Failed to complete task');
      return false;
    }
    showToast('Task completed');
    fetchTasks();
    return true;
  };

  const createFollowUp = async (data: {
    candidate_id: string;
    assignee_id: string;
    title: string;
    notes: string;
    follow_up_at: string;
  }) => {
    const { error } = await supabase.from('crm_follow_ups').insert({
      company_id: crmUser.company_id,
      candidate_id: data.candidate_id,
      assignee_id: data.assignee_id,
      created_by_id: crmUser.id,
      title: data.title,
      notes: data.notes || null,
      follow_up_at: data.follow_up_at,
    });
    if (error) {
      showToast(error.message);
      return false;
    }
    showToast('Follow-up scheduled');
    fetchFollowUps();
    return true;
  };

  const completeFollowUp = async (id: string) => {
    const { error } = await supabase
      .from('crm_follow_ups')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', id);
    if (error) {
      showToast('Failed to complete follow-up');
      return false;
    }
    showToast('Follow-up done');
    fetchFollowUps();
    return true;
  };

  const createDrawerFollowUp = async (data: {
    title: string;
    notes: string;
    follow_up_at: string;
  }) => {
    if (!selectedId) return false;
    const ok = await createFollowUp({
      candidate_id: selectedId,
      assignee_id: crmUser.id,
      title: data.title,
      notes: data.notes,
      follow_up_at: data.follow_up_at,
    });
    if (ok) await loadDrawerFollowUps(selectedId);
    return ok;
  };

  const completeDrawerFollowUp = async (id: string) => {
    const ok = await completeFollowUp(id);
    if (ok && selectedId) await loadDrawerFollowUps(selectedId);
    return ok;
  };

  const dismissNotification = async (key: string) => {
    await supabase.from('crm_notification_dismissals').upsert({
      crm_user_id: crmUser.id,
      notification_key: key,
    });
    setDismissedKeys(prev => new Set([...prev, key]));
  };

  const logActivity = async (message: string, icon = 'activity', iconColor = '#f5a623') => {
    await supabase.from('crm_activity').insert({
      company_id: crmUser.company_id,
      message,
      icon,
      icon_color: iconColor,
    });
    fetchActivities();
  };

  const updateStage = async (candidateId: string, stage: string) => {
    const { error } = await supabase.from('crm_candidates').update({ stage }).eq('id', candidateId);
    if (error) {
      showToast(`Failed to update stage: ${error.message}`);
      return;
    }
    const label = getStage(stage as CrmCandidate['stage']).label;
    const c = selectedCandidate?.id === candidateId ? selectedCandidate : await fetchCandidateById(candidateId);
    const { error: tlErr } = await supabase.from('crm_timeline_events').insert({
      candidate_id: candidateId,
      label: `Stage: ${label}`,
      event_date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      color: getStage(stage as CrmCandidate['stage']).color,
      is_done: true,
      sort_order: timeline.length,
    });
    if (tlErr) {
      showToast(`Stage saved but timeline failed: ${tlErr.message}`);
    }
    await logActivity(`${c?.full_name ?? 'Driver'} moved to ${label}`, 'ti-arrows-move', getStage(stage as CrmCandidate['stage']).color);
    showToast(`Stage updated to: ${label}`);
    await autoConfirmAssignment(candidateId, `Stage updated to ${label}`);
    await refreshAfterMutation();
    if (selectedId === candidateId) {
      const detail = await fetchCandidateById(candidateId);
      if (detail) setSelectedCandidate(detail);
      loadCandidateDetails(candidateId);
    }
  };

  const addNote = async (content: string) => {
    if (!selectedId) return;
    const { error } = await supabase.from('crm_candidate_notes').insert({
      candidate_id: selectedId,
      author_id: crmUser.user_id,
      author_name: crmUser.full_name,
      content,
    });
    if (error) {
      showToast(`Failed to save note: ${error.message}`);
      return;
    }
    showToast('Note saved');
    await autoConfirmAssignment(selectedId, content);
    loadCandidateDetails(selectedId);
  };

  const deleteNote = async (noteId: string) => {
    await supabase.from('crm_candidate_notes').delete().eq('id', noteId);
    if (selectedId) loadCandidateDetails(selectedId);
  };

  const addCandidate = async (data: {
    first_name: string;
    last_name: string;
    phone: string;
    email: string;
    cdl_class: string;
    state: string;
    dot_number: string;
    years_experience: number;
    stage: string;
    endorsements: string;
    source: string;
  }) => {
    const fullName = `${data.first_name} ${data.last_name}`;
    const existingCdlId = await findExistingDriverId(fullName);

    const colors = ['#22c55e', '#a855f7', '#f97316', '#3b82f6', '#14b8a6'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const { data: inserted, error } = await supabase.from('crm_candidates').insert({
      ...data,
      company_id: crmUser.company_id,
      created_by: crmUser.user_id,
      avatar_color: color,
      cdl_driver_id: existingCdlId,
      cdl_link_pending: false,
    }).select('id').single();

    if (error || !inserted) {
      showToast('Failed to add driver');
      return;
    }

    const st = getStage(data.stage as CrmCandidate['stage']);
    void supabase.from('crm_timeline_events').insert({
      candidate_id: inserted.id,
      label: `Added as ${st.label}`,
      event_date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      color: st.color,
      is_done: true,
      sort_order: 0,
    });

    void logActivity(`${fullName} added to pipeline`, 'ti-user-plus', '#3b82f6');
    showToast('Driver added successfully');
    setShowAddModal(false);
    await refreshAfterMutation();

    if (!existingCdlId) {
      void linkCdlDriverToCandidate(inserted.id, fullName).then(async ok => {
        if (ok) await refreshAfterMutation();
      });
    }
  };

  const openCdlScore = () => window.open(CDL_SCORE_URL, '_blank');

  const showDriverSearch = ['dashboard', 'drivers', 'archived'].includes(activeView);

  const taskOpenCount = useMemo(
    () => crmTasks.filter(t => t.status === 'open' && t.assignee_id === crmUser.id).length,
    [crmTasks, crmUser.id],
  );

  const followUpOpenCount = useMemo(
    () => followUps.filter(f => f.status === 'pending' && f.assignee_id === crmUser.id).length,
    [followUps, crmUser.id],
  );

  const updateCandidateContact = async (candidateId: string, patch: DriverContactPatch) => {
    const { error } = await supabase.from('crm_candidates').update({
      first_name: patch.first_name.trim(),
      last_name: patch.last_name.trim(),
      phone: patch.phone.trim() || null,
      email: patch.email.trim() || null,
      dot_number: patch.dot_number.trim() || null,
      years_experience: patch.years_experience,
      state: patch.state.trim() || null,
      cdl_class: patch.cdl_class.trim() || 'Class A',
      endorsements: patch.endorsements.trim() || null,
      updated_at: new Date().toISOString(),
    }).eq('id', candidateId);
    if (error) {
      showToast(error.message);
      return false;
    }
    showToast('Driver details updated');
    await refreshAfterMutation();
    if (selectedId === candidateId) {
      const detail = await fetchCandidateById(candidateId);
      if (detail) setSelectedCandidate(detail);
    }
    return true;
  };

  const openRecruiterAssignmentDriver = async (index: number, ids: string[]) => {
    setRecruiterDriverNav({ ids, index });
    const id = ids[index];
    if (!id) return;
    await openDrawer(id);
  };

  const closeRecruiterAssignmentDriver = () => {
    setRecruiterDriverNav(null);
    setSelectedId(null);
    setSelectedCandidate(null);
  };

  const isArchivedView = activeView === 'archived';

  const toggleDriverSelect = (id: string) => {
    setSelectedDriverIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleDriverPageSelect = () => {
    const allOnPage = driverRows.every(c => selectedDriverIds.has(c.id));
    setSelectedDriverIds(prev => {
      const next = new Set(prev);
      if (allOnPage) {
        for (const c of driverRows) next.delete(c.id);
      } else {
        for (const c of driverRows) next.add(c.id);
      }
      return next;
    });
  };

  const bulkUnassign = async (assignmentIds: string[]) => {
    let removed = 0;
    for (let i = 0; i < assignmentIds.length; i += 40) {
      const chunk = assignmentIds.slice(i, i + 40);
      const { error } = await supabase
        .from('crm_assignments')
        .delete()
        .in('id', chunk)
        .eq('company_id', crmUser.company_id)
        .eq('status', 'pending');
      if (error) {
        showToast(error.message);
        return removed;
      }
      removed += chunk.length;
    }
    showToast(`Unassigned ${removed} drivers`);
    fetchAssignments();
    fetchTeamData();
    fetchDriverList();
    return removed;
  };

  const archiveDrivers = async (ids: string[]) => {
    const { error } = await supabase
      .from('crm_candidates')
      .update({ archived_at: new Date().toISOString() })
      .in('id', ids);
    if (error) {
      showToast(error.message);
      return false;
    }
    showToast(`Archived ${ids.length} drivers`);
    setSelectedDriverIds(new Set());
    await refreshAfterMutation();
    return true;
  };

  const restoreDrivers = async (ids: string[]) => {
    const { error } = await supabase
      .from('crm_candidates')
      .update({ archived_at: null })
      .in('id', ids);
    if (error) {
      showToast(error.message);
      return false;
    }
    showToast(`Restored ${ids.length} drivers`);
    setSelectedDriverIds(new Set());
    await refreshAfterMutation();
    return true;
  };

  const deleteDrivers = async (ids: string[]) => {
    if (!window.confirm(`Permanently delete ${ids.length} driver(s)? This cannot be undone.`)) return false;
    const { error } = await supabase.from('crm_candidates').delete().in('id', ids);
    if (error) {
      showToast(error.message);
      return false;
    }
    showToast(`Deleted ${ids.length} drivers`);
    setSelectedDriverIds(new Set());
    await refreshAfterMutation();
    return true;
  };

  const bulkAssignSelected = async () => {
    if (!bulkBarAssigneeId || selectedDriverIds.size === 0) return;
    const n = await bulkAssign([...selectedDriverIds], bulkBarAssigneeId, '');
    if (n > 0) {
      setSelectedDriverIds(new Set());
      setBulkBarAssigneeId('');
    }
  };

  const notificationItems = useMemo(
    () => buildNotifications(crmTasks, assignments, followUps, crmUser.id, dismissedKeys),
    [crmTasks, assignments, followUps, crmUser.id, dismissedKeys],
  );

  const driverBulkBar = selectedDriverIds.size > 0 && (isArchivedView || activeView === 'drivers' || activeView === 'dashboard') && (
    <div className="driver-bulk-bar">
      <span className="driver-bulk-count">{selectedDriverIds.size} selected</span>
      {isArchivedView ? (
        <>
          <button type="button" className="btn btn-gold" onClick={() => void restoreDrivers([...selectedDriverIds])}>
            <i className="ti ti-restore" /> Restore
          </button>
          {isAdmin && (
            <button type="button" className="btn btn-ghost driver-bulk-delete" onClick={() => void deleteDrivers([...selectedDriverIds])}>
              <i className="ti ti-trash" /> Delete permanently
            </button>
          )}
        </>
      ) : (
        <>
          {isAdmin && (
            <>
              <select className="assign-input" value={bulkBarAssigneeId} onChange={e => setBulkBarAssigneeId(e.target.value)}>
                <option value="">Assign to…</option>
                {recruiters.map(r => (
                  <option key={r.id} value={r.id}>{r.full_name}</option>
                ))}
              </select>
              <button type="button" className="btn btn-gold" disabled={!bulkBarAssigneeId} onClick={() => void bulkAssignSelected()}>
                Assign
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => void archiveDrivers([...selectedDriverIds])}>
                Archive
              </button>
              <button type="button" className="btn btn-ghost driver-bulk-delete" onClick={() => void deleteDrivers([...selectedDriverIds])}>
                Delete
              </button>
            </>
          )}
          {!isAdmin && (
            <button type="button" className="btn btn-ghost" onClick={() => void archiveDrivers([...selectedDriverIds])}>
              Archive
            </button>
          )}
        </>
      )}
      <button type="button" className="btn btn-ghost" onClick={() => setSelectedDriverIds(new Set())}>Clear</button>
    </div>
  );

  const driverTable = (
    <>
      {driverBulkBar}
      <DriverTable
        title={isArchivedView ? 'Archived Drivers' : isAdmin ? 'All Drivers' : 'My Assigned Drivers'}
        candidates={driverRows}
        totalCount={driverTotal}
        page={driverPage}
        totalPages={driverTotalPages}
        pageSize={DRIVER_PAGE_SIZE}
        loading={driversLoading}
        onPageChange={setDriverPage}
        filter={filter}
        sourceFilter={sourceFilter}
        followUpFilter={followUpFilter}
        sortBy={sortBy}
        isArchivedView={isArchivedView}
        onFilterChange={f => setFilter(f)}
        onSourceFilterChange={setSourceFilter}
        onFollowUpFilterChange={setFollowUpFilter}
        onSortChange={setSortBy}
        hideFilters={isArchivedView}
        onClearFilters={() => {
          setFilter('all');
          setSourceFilter('all');
          setFollowUpFilter('all');
          setSortBy('updated_desc');
        }}
        onSelect={id => void openDrawer(id)}
        onOpenCdlScore={openCdlScore}
        showImport={isAdmin && !isArchivedView}
        onImport={isAdmin ? () => setShowImportModal(true) : undefined}
        showSourceFilters={isAdmin && !isArchivedView}
        showAssignee={isAdmin && !isArchivedView}
        selectable={activeView === 'drivers' || activeView === 'dashboard' || activeView === 'archived'}
        selectedIds={selectedDriverIds}
        onToggleSelect={toggleDriverSelect}
        onTogglePageSelect={toggleDriverPageSelect}
      />
    </>
  );

  if (appLoading) {
    return (
      <div className="login-page">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <>
      <Sidebar
        crmUser={crmUser}
        activeView={activeView}
        driverCount={driverCount}
        alertCount={alertCount}
        assignmentCount={assignmentPendingCount}
        taskCount={taskOpenCount}
        followUpCount={followUpOpenCount}
        notificationCount={notificationItems.length}
        isAdmin={isAdmin}
        mobileOpen={sidebarOpen}
        onMobileClose={() => setSidebarOpen(false)}
        onNavigate={view => {
          setRecruiterDriverNav(null);
          setSelectedDriverIds(new Set());
          if (view !== 'archived' && filter === 'archived') setFilter('all');
          setActiveView(view);
          setSidebarOpen(false);
        }}
        onOpenCdlScore={openCdlScore}
      />
      <div className="main">
        <TopBar
          view={activeView}
          search={search}
          onSearchChange={setSearch}
          onMenuOpen={() => setSidebarOpen(true)}
          onAddDriver={() => setShowAddModal(true)}
          showSearch={showDriverSearch}
          showAddDriver={isAdmin && !['assignments', 'tasks', 'followups', 'notifications', 'leaderboard', 'archived'].includes(activeView)}
          onImport={isAdmin ? () => setShowImportModal(true) : undefined}
          showImport={isAdmin && ['dashboard', 'drivers'].includes(activeView)}
        />
        <div className="content">
          {activeView === 'dashboard' && (
            <>
              <StatsGrid stats={stats} />
              <div className="table-wrap pipeline-section" style={{ marginBottom: 18 }}>
                <div className="table-header">
                  <div className="table-title">
                    <i className="ti ti-kanban" style={{ color: 'var(--gold)', marginRight: 8 }} />
                    Hiring Pipeline
                  </div>
                  <button type="button" className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => setPipelineOpen(v => !v)}>
                    <i className={`ti ${pipelineOpen ? 'ti-eye' : 'ti-eye-off'}`} />
                    {pipelineOpen ? ' Hide' : ' Show'}
                  </button>
                </div>
                {pipelineOpen && (
                  <div style={{ padding: '14px 14px 10px' }}>
                    <Pipeline
                      candidates={dashboardStats?.pipeline_candidates ?? []}
                      onSelect={id => void openDrawer(id)}
                    />
                  </div>
                )}
              </div>
              <div className="dashboard-grid">
                <div className="drivers-panel">{driverTable}</div>
                <RightColumn
                  upcoming={dashboardStats?.upcoming ?? []}
                  activities={activities}
                  onSelect={id => void openDrawer(id)}
                />
              </div>
            </>
          )}

          {activeView === 'drivers' && (
            <div className="drivers-full">{driverTable}</div>
          )}

          {activeView === 'archived' && (
            <div className="drivers-full">{driverTable}</div>
          )}

          {activeView === 'assignments' && !isAdmin && recruiterDriverNav ? (
            <RecruiterDriverPage
              candidate={selectedCandidate}
              loading={drawerLoading}
              notes={notes}
              timeline={timeline}
              followUps={drawerFollowUps}
              attachments={attachments}
              crmUser={crmUser}
              companyId={crmUser.company_id}
              driverIds={recruiterDriverNav.ids}
              currentIndex={recruiterDriverNav.index}
              onBack={closeRecruiterAssignmentDriver}
              onNavigate={idx => void openRecruiterAssignmentDriver(idx, recruiterDriverNav.ids)}
              onStageChange={stage => selectedCandidate && updateStage(selectedCandidate.id, stage)}
              onAddNote={addNote}
              onDeleteNote={deleteNote}
              onSaveContact={patch => selectedCandidate ? updateCandidateContact(selectedCandidate.id, patch) : Promise.resolve(false)}
              onOpenCdlScore={openCdlScore}
              onLinkCdlDriver={linkCdlDriver}
              onCdlLinked={refreshAfterMutation}
              onCreateFollowUp={createDrawerFollowUp}
              onCompleteFollowUp={completeDrawerFollowUp}
              onRefreshAttachments={async () => { if (selectedId) await loadAttachments(selectedId); }}
              onUploadError={msg => showToast(msg)}
            />
          ) : activeView === 'assignments' && (
            <AssignmentsView
              crmUser={crmUser}
              assignments={assignments}
              teamStats={teamStats}
              recruiters={recruiters}
              onFetchDriverPage={fetchDriverPage}
              onAssign={assignLead}
              onBulkAssign={bulkAssign}
              onBulkUnassign={bulkUnassign}
              onSelectCandidate={(id, ids) => {
                if (!isAdmin && ids?.length) void openRecruiterAssignmentDriver(ids.indexOf(id), ids);
                else void openDrawer(id);
              }}
              onRefresh={() => { fetchAssignments(); fetchTeamData(); fetchStats(); }}
            />
          )}

          {activeView === 'tasks' && (
            <TasksView
              crmUser={crmUser}
              tasks={crmTasks}
              recruiters={recruiters}
              pickerDrivers={pickerDrivers}
              onCreate={createTask}
              onComplete={completeTask}
              onSelectCandidate={id => void openDrawer(id)}
            />
          )}

          {activeView === 'followups' && (
            <FollowUpsView
              crmUser={crmUser}
              followUps={followUps}
              pickerDrivers={pickerDrivers}
              recruiters={recruiters}
              onCreate={createFollowUp}
              onComplete={completeFollowUp}
              onSelectCandidate={id => void openDrawer(id)}
            />
          )}

          {activeView === 'notifications' && (
            <NotificationsView
              items={notificationItems}
              onDismiss={dismissNotification}
              onOpenCandidate={id => void openDrawer(id)}
              onGoTasks={() => setActiveView('tasks')}
              onGoAssignments={() => setActiveView('assignments')}
              onGoFollowUps={() => setActiveView('followups')}
            />
          )}

          {activeView === 'leaderboard' && (
            <LeaderboardView rows={leaderboard} loading={leaderboardLoading} />
          )}

          {['reports', 'alerts', 'carriers', 'settings'].includes(activeView) && (
            <CrmViews
              view={activeView as 'reports' | 'alerts' | 'carriers' | 'settings'}
              stageCounts={dashboardStats?.stage_counts ?? {}}
              stats={stats}
              crmUser={crmUser}
              theme={theme}
              onThemeChange={setTheme}
              fontSizePx={fontSizePx}
              onFontSizePxChange={setFontSizePx}
              onSelect={id => void openDrawer(id)}
              onSignOut={onSignOut}
            />
          )}
        </div>
      </div>

      {selectedId && (selectedCandidate || drawerLoading) && (isAdmin || !recruiterDriverNav || activeView !== 'assignments') && (
        <DriverDrawer
          candidate={selectedCandidate}
          loading={drawerLoading}
          notes={notes}
          timeline={timeline}
          isAdmin={crmUser.role === 'admin'}
          recruiters={recruiters}
          onClose={() => { setSelectedId(null); setSelectedCandidate(null); }}
          onStageChange={stage => selectedCandidate && updateStage(selectedCandidate.id, stage)}
          onAddNote={addNote}
          onDeleteNote={deleteNote}
          onOpenCdlScore={openCdlScore}
          onAssignLead={assignLead}
          onLinkCdlDriver={linkCdlDriver}
          onCdlLinked={refreshAfterMutation}
          attachments={attachments}
          companyId={crmUser.company_id}
          uploadedById={crmUser.id}
          crmUser={crmUser}
          followUps={drawerFollowUps}
          onCreateFollowUp={createDrawerFollowUp}
          onCompleteFollowUp={completeDrawerFollowUp}
          onRefreshAttachments={async () => { if (selectedId) await loadAttachments(selectedId); }}
          onUploadError={msg => showToast(msg)}
          onSaveContact={patch => selectedCandidate ? updateCandidateContact(selectedCandidate.id, patch) : Promise.resolve(false)}
        />
      )}

      {showImportModal && (
        <ImportDriversModal
          onClose={() => setShowImportModal(false)}
          onImport={importDrivers}
        />
      )}

      {showAddModal && (
        <AddDriverModal
          onClose={() => setShowAddModal(false)}
          onSave={addCandidate}
        />
      )}

      <Toast message={toast} />
    </>
  );
}
