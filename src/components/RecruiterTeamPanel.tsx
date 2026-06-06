import { useState } from 'react';
import type { CrmAssignment, CrmTeamStat } from '../lib/types';
import { RecruiterDriversModal } from './RecruiterDriversModal';
import { AssignmentDaysStrip } from './AssignmentDaysStrip';

interface Props {
  teamStats: CrmTeamStat[];
  assignments: CrmAssignment[];
  onSelectCandidate: (id: string) => void;
}

export function RecruiterTeamPanel({ teamStats, assignments, onSelectCandidate }: Props) {
  const [modalRecruiterId, setModalRecruiterId] = useState<string | null>(null);

  const modalRecruiter = teamStats.find(s => s.assignee_id === modalRecruiterId);
  const modalAssignments = modalRecruiterId
    ? assignments.filter(a => a.assignee_id === modalRecruiterId)
    : [];

  return (
    <div className="recruiter-team-panel">
      <div className="assignments-panel-title">
        <i className="ti ti-users" /> Recruiter workload
      </div>
      <p className="recruiter-team-hint">Click a recruiter to open their driver list with search. Timeline below shows all assignments by day.</p>

      {teamStats.length === 0 ? (
        <p className="assignments-empty-inline">No recruiters yet — add CRM users in CDL Score admin.</p>
      ) : (
        <div className="recruiter-roster-table-wrap">
          <table className="recruiter-roster-table">
            <thead>
              <tr>
                <th>Recruiter</th>
                <th>Assigned</th>
                <th>Open</th>
                <th>Done</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {teamStats.map(s => {
                const rate = Number(s.total) > 0
                  ? Math.round((Number(s.completed) / Number(s.total)) * 100)
                  : 0;
                return (
                  <tr
                    key={s.assignee_id}
                    className="recruiter-roster-row clickable"
                    onClick={() => setModalRecruiterId(s.assignee_id)}
                  >
                    <td>
                      <span className="recruiter-roster-name">{s.assignee_name}</span>
                      <i className="ti ti-chevron-right recruiter-roster-chevron" />
                    </td>
                    <td>{Number(s.total)}</td>
                    <td><span className="team-stat-pill team-stat-pill-open">{Number(s.pending)}</span></td>
                    <td><span className="team-stat-pill team-stat-pill-done">{Number(s.completed)}</span></td>
                    <td>
                      <div className="recruiter-roster-bar">
                        <div className="team-stat-bar-fill" style={{ width: `${rate}%` }} />
                      </div>
                      <span className="recruiter-roster-pct">{rate}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="assignments-panel" style={{ marginTop: 18 }}>
        <div className="assignments-panel-title">
          <i className="ti ti-calendar" /> Assignments by day
        </div>
        <AssignmentDaysStrip assignments={assignments} showRecruiter onSelectDriver={(id) => onSelectCandidate(id)} />
      </div>

      {modalRecruiterId && modalRecruiter && (
        <RecruiterDriversModal
          recruiterName={modalRecruiter.assignee_name}
          assignments={modalAssignments}
          onClose={() => setModalRecruiterId(null)}
          onSelectCandidate={id => {
            setModalRecruiterId(null);
            onSelectCandidate(id);
          }}
        />
      )}
    </div>
  );
}
