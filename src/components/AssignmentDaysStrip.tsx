import type { CrmAssignment } from '../lib/types';
import { getStage } from '../lib/stages';
import { groupByAssignmentDay } from '../lib/assignmentGroups';

interface Props {
  assignments: CrmAssignment[];
  showRecruiter?: boolean;
  onSelectDriver?: (candidateId: string, orderedIds: string[]) => void;
  compact?: boolean;
}

function candidateName(a: CrmAssignment) {
  const c = a.candidate;
  if (!c) return 'Unknown';
  return `${c.first_name} ${c.last_name}`;
}

export function AssignmentDaysStrip({ assignments, showRecruiter, onSelectDriver, compact }: Props) {
  const days = groupByAssignmentDay(assignments);
  const allIds = assignments.map(a => a.candidate_id);

  if (assignments.length === 0) {
    return <p className="assignments-empty-inline">No assignments yet.</p>;
  }

  return (
    <div className={`assignment-days-strip${compact ? ' compact' : ''}`}>
      <div className="assignment-days-scroll">
        {days.map(day => {
          const done = day.items.filter(a => a.status === 'completed').length;
          const pct = day.items.length ? Math.round((done / day.items.length) * 100) : 0;
          return (
            <article key={day.label} className="assignment-day-column">
              <header className="assignment-day-column-head">
                <span className="assignment-day-column-date">{day.label}</span>
                <span className="assignment-day-column-stats">
                  {day.items.length} drivers · <strong>{pct}%</strong> done
                </span>
                <div className="assignment-day-column-bar">
                  <div className="assignment-day-column-fill" style={{ width: `${pct}%` }} />
                </div>
              </header>
              <ul className="assignment-day-column-list">
                {day.items.map(a => {
                  const st = a.candidate ? getStage(a.candidate.stage) : null;
                  const isPending = a.status === 'pending';
                  const inner = (
                    <>
                      <span className="assignment-day-driver-name">{candidateName(a)}</span>
                      <span className="assignment-day-driver-stage" style={{ color: st?.color }}>{st?.label ?? '—'}</span>
                      {showRecruiter && a.assignee?.full_name && (
                        <span className="assignment-day-driver-recruiter">{a.assignee.full_name}</span>
                      )}
                      <span className={`assign-status assign-status-${a.status}`}>
                        {isPending ? 'Open' : 'Done'}
                      </span>
                    </>
                  );
                  return (
                    <li key={a.id}>
                      {onSelectDriver ? (
                        <button type="button" className="assignment-day-driver-btn" onClick={() => onSelectDriver(a.candidate_id, allIds)}>
                          {inner}
                        </button>
                      ) : (
                        <div className="assignment-day-driver-btn static">{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
