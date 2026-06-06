import type { CrmAssignment } from '../lib/types';
import { getStage } from '../lib/stages';
import { groupByAssignmentDay } from '../lib/assignmentGroups';

interface Props {
  assignments: CrmAssignment[];
  showRecruiter?: boolean;
  onSelect: (candidateId: string, orderedIds: string[]) => void;
}

function candidateName(a: CrmAssignment) {
  const c = a.candidate;
  if (!c) return 'Unknown driver';
  return `${c.first_name} ${c.last_name}`;
}

export function AssignmentDayList({ assignments, showRecruiter, onSelect }: Props) {
  const days = groupByAssignmentDay(assignments);
  const allIds = assignments.map(a => a.candidate_id);

  if (assignments.length === 0) {
    return (
      <div className="assignments-empty">
        <i className="ti ti-clipboard-off" />
        <p>No assignments in this view.</p>
      </div>
    );
  }

  return (
    <div className="assignment-day-groups">
      {days.map(day => (
          <section key={day.label} className="assignment-day-section">
            <h3 className="assignment-day-heading">
              <i className="ti ti-calendar" />
              {day.label}
              <span className="assignment-day-count">{day.items.length}</span>
            </h3>
            <div className="assignment-day-list">
              {day.items.map(a => {
                const st = a.candidate ? getStage(a.candidate.stage) : null;
                const isPending = a.status === 'pending';
                return (
                  <button
                    key={a.id}
                    type="button"
                    className={`assignment-day-row${isPending ? '' : ' done'}`}
                    onClick={() => onSelect(a.candidate_id, allIds)}
                  >
                    <span className={`assignment-day-stripe${isPending ? ' open' : ' done'}`} />
                    <span className="assignment-day-main">
                      <span className="assignment-day-name">{candidateName(a)}</span>
                      <span className="assignment-day-meta">
                        {st?.label ?? '—'}
                        {a.candidate?.phone ? ` · ${a.candidate.phone}` : ''}
                      </span>
                      {showRecruiter && a.assignee?.full_name && (
                        <span className="assignment-day-recruiter">
                          <i className="ti ti-user" /> {a.assignee.full_name}
                        </span>
                      )}
                      {a.instructions && (
                        <span className="assignment-day-task">{a.instructions}</span>
                      )}
                    </span>
                    <span className={`assign-status assign-status-${a.status}`}>
                      {isPending ? 'Open' : 'Done'}
                    </span>
                    <i className="ti ti-chevron-right assignment-day-chevron" />
                  </button>
                );
              })}
            </div>
          </section>
      ))}
    </div>
  );
}
