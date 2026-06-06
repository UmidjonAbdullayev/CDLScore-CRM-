import { useEffect, useState } from 'react';
import type { CrmAssignment, CrmDriverListRow, CrmTeamMember, CrmTeamStat, CrmUser } from '../lib/types';
import type { DriverListQuery } from '../lib/candidates';
import type { CrmDriversPage } from '../lib/types';
import { getStage } from '../lib/stages';
import { BulkAssignPanel } from './BulkAssignPanel';
import { BulkUnassignPanel } from './BulkUnassignPanel';
import { RecruiterTeamPanel } from './RecruiterTeamPanel';
import { AssignmentDaysStrip } from './AssignmentDaysStrip';

interface Props {
  crmUser: CrmUser;
  assignments: CrmAssignment[];
  teamStats: CrmTeamStat[];
  recruiters: CrmTeamMember[];
  onFetchDriverPage: (query: DriverListQuery) => Promise<CrmDriversPage>;
  onAssign: (candidateId: string, assigneeId: string, instructions: string) => Promise<boolean>;
  onBulkAssign: (candidateIds: string[], assigneeId: string, instructions: string) => Promise<number>;
  onBulkUnassign: (assignmentIds: string[]) => Promise<number>;
  onSelectCandidate: (candidateId: string, orderedIds?: string[]) => void;
  onRefresh: () => void;
}

export function AssignmentsView({
  crmUser,
  assignments,
  teamStats,
  recruiters,
  onFetchDriverPage,
  onAssign,
  onBulkAssign,
  onBulkUnassign,
  onSelectCandidate,
  onRefresh,
}: Props) {
  const isAdmin = crmUser.role === 'admin';
  const [adminTab, setAdminTab] = useState<'recruiters' | 'bulk' | 'unassign' | 'quick' | 'byday'>('recruiters');
  const [quickDrivers, setQuickDrivers] = useState<CrmDriverListRow[]>([]);
  const [tab, setTab] = useState<'pending' | 'completed' | 'all'>('pending');
  const [assignCandidateId, setAssignCandidateId] = useState('');
  const [assignRecruiterId, setAssignRecruiterId] = useState('');
  const [assignInstructions, setAssignInstructions] = useState('');
  const [assigning, setAssigning] = useState(false);

  const myPending = assignments.filter(a => a.status === 'pending');
  const myCompleted = assignments.filter(a => a.status === 'completed');
  const filtered = tab === 'all'
    ? assignments
    : assignments.filter(a => a.status === tab);

  const totals = teamStats.reduce(
    (acc, s) => ({
      total: acc.total + Number(s.total),
      completed: acc.completed + Number(s.completed),
      pending: acc.pending + Number(s.pending),
    }),
    { total: 0, completed: 0, pending: 0 },
  );

  useEffect(() => {
    if (isAdmin && adminTab === 'quick') {
      onFetchDriverPage({ page: 0, pageSize: 200, unassignedOnly: true }).then(p => setQuickDrivers(p.rows));
    }
  }, [isAdmin, adminTab, onFetchDriverPage]);

  const handleAssign = async () => {
    if (!assignCandidateId || !assignRecruiterId) return;
    setAssigning(true);
    const ok = await onAssign(assignCandidateId, assignRecruiterId, assignInstructions.trim());
    setAssigning(false);
    if (ok) {
      setAssignCandidateId('');
      setAssignRecruiterId('');
      setAssignInstructions('');
      onRefresh();
    }
  };

  return (
    <div className="assignments-page">
      <div className="assignments-hero">
        <div className="assignments-hero-icon">
          <i className="ti ti-clipboard-check" />
        </div>
        <div>
          <h2 className="assignments-hero-title">
            {isAdmin ? 'Team Assignments' : 'My Assignments'}
          </h2>
          <p className="assignments-hero-sub">
            {isAdmin
              ? 'View recruiter workload, assignments by day, bulk assign, or quick-assign a single lead.'
              : 'Tap a driver to open their full profile. Work through your list day by day.'}
          </p>
        </div>
        {isAdmin && (
          <div className="assignments-hero-stats">
            <div className="assign-stat">
              <span className="assign-stat-num">{totals.pending}</span>
              <span className="assign-stat-label">Open</span>
            </div>
            <div className="assign-stat assign-stat-done">
              <span className="assign-stat-num">{totals.completed}</span>
              <span className="assign-stat-label">Confirmed</span>
            </div>
            <div className="assign-stat">
              <span className="assign-stat-num">{totals.total}</span>
              <span className="assign-stat-label">Total</span>
            </div>
          </div>
        )}
        {!isAdmin && (
          <div className="assignments-hero-stats">
            <div className="assign-stat">
              <span className="assign-stat-num">{myPending.length}</span>
              <span className="assign-stat-label">To do</span>
            </div>
            <div className="assign-stat assign-stat-done">
              <span className="assign-stat-num">{myCompleted.length}</span>
              <span className="assign-stat-label">Done</span>
            </div>
          </div>
        )}
      </div>

      {isAdmin && (
        <>
          <div className="assignments-tabs assignments-admin-tabs">
            {([
              { key: 'recruiters' as const, label: 'Recruiters', icon: 'ti-users' },
              { key: 'byday' as const, label: 'By day', icon: 'ti-calendar' },
              { key: 'bulk' as const, label: 'Bulk assign', icon: 'ti-users-group' },
              { key: 'unassign' as const, label: 'Unassign', icon: 'ti-user-minus' },
              { key: 'quick' as const, label: 'Quick assign', icon: 'ti-user-plus' },
            ]).map(t => (
              <button
                key={t.key}
                type="button"
                className={`assign-tab${adminTab === t.key ? ' active' : ''}`}
                onClick={() => setAdminTab(t.key)}
              >
                <i className={`ti ${t.icon}`} />
                {t.label}
              </button>
            ))}
          </div>

          {adminTab === 'recruiters' && (
            <div className="assignments-panel">
              <RecruiterTeamPanel
                teamStats={teamStats}
                assignments={assignments}
                onSelectCandidate={id => onSelectCandidate(id)}
              />
            </div>
          )}

          {adminTab === 'byday' && (
            <div className="assignments-panel">
              <div className="assignments-panel-title">
                <i className="ti ti-calendar" /> All assignments by day
              </div>
              <p className="recruiter-team-hint">Scroll horizontally — each column is a day with driver names and completion %.</p>
              <AssignmentDaysStrip assignments={assignments} showRecruiter onSelectDriver={id => onSelectCandidate(id)} />
            </div>
          )}

          {adminTab === 'unassign' && (
            <BulkUnassignPanel
              assignments={assignments}
              recruiters={recruiters}
              onBulkUnassign={onBulkUnassign}
            />
          )}

          {adminTab === 'bulk' && (
            <BulkAssignPanel
              onFetchPage={onFetchDriverPage}
              recruiters={recruiters}
              onBulkAssign={onBulkAssign}
            />
          )}

          {adminTab === 'quick' && (
            <div className="assignments-panel assign-panel-new">
              <div className="assignments-panel-title">
                <i className="ti ti-user-plus" /> Quick assign (single lead)
              </div>
              <div className="assign-form">
                <select
                  value={assignCandidateId}
                  onChange={e => setAssignCandidateId(e.target.value)}
                  className="assign-input"
                >
                  <option value="">Select driver / lead…</option>
                  {quickDrivers.map(c => (
                    <option key={c.id} value={c.id}>{c.full_name} · {getStage(c.stage).label}</option>
                  ))}
                </select>
                <select
                  value={assignRecruiterId}
                  onChange={e => setAssignRecruiterId(e.target.value)}
                  className="assign-input"
                >
                  <option value="">Assign to recruiter…</option>
                  {recruiters.map(r => (
                    <option key={r.id} value={r.id}>{r.full_name}</option>
                  ))}
                </select>
                <textarea
                  value={assignInstructions}
                  onChange={e => setAssignInstructions(e.target.value)}
                  placeholder="Instructions (call, schedule MVR, follow up, etc.)"
                  className="assign-textarea"
                  rows={2}
                />
                <button
                  type="button"
                  className="btn btn-assign"
                  disabled={assigning || !assignCandidateId || !assignRecruiterId}
                  onClick={handleAssign}
                >
                  {assigning ? 'Assigning…' : 'Assign lead'}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {!isAdmin && (
        <>
          <div className="assignments-tabs">
            {(['pending', 'completed', 'all'] as const).map(t => (
              <button
                key={t}
                type="button"
                className={`assign-tab${tab === t ? ' active' : ''}`}
                onClick={() => setTab(t)}
              >
                {t === 'pending' ? 'Open' : t === 'completed' ? 'Confirmed' : 'All'}
                <span className="assign-tab-count">
                  {t === 'pending'
                    ? myPending.length
                    : t === 'completed'
                      ? myCompleted.length
                      : assignments.length}
                </span>
              </button>
            ))}
          </div>

          <AssignmentDaysStrip
            assignments={filtered}
            onSelectDriver={(id, ids) => onSelectCandidate(id, ids)}
          />
        </>
      )}
    </div>
  );
}
