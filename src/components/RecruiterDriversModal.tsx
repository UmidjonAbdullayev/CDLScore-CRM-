import { useMemo, useState } from 'react';
import type { CrmAssignment } from '../lib/types';
import { getStage } from '../lib/stages';
import { groupByAssignmentDay } from '../lib/assignmentGroups';
import { useDebouncedValue } from '../lib/useDebouncedValue';

interface Props {
  recruiterName: string;
  assignments: CrmAssignment[];
  onClose: () => void;
  onSelectCandidate: (candidateId: string) => void;
}

function candidateName(a: CrmAssignment) {
  const c = a.candidate;
  if (!c) return 'Unknown driver';
  return `${c.first_name} ${c.last_name}`;
}

export function RecruiterDriversModal({ recruiterName, assignments, onClose, onSelectCandidate }: Props) {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const filtered = useMemo(() => {
    let list = assignments;
    if (statusFilter !== 'all') list = list.filter(a => a.status === statusFilter);
    const q = debouncedSearch.toLowerCase().trim();
    if (!q) return list;
    return list.filter(a => {
      const name = candidateName(a).toLowerCase();
      const phone = a.candidate?.phone ?? '';
      return name.includes(q) || phone.includes(q);
    });
  }, [assignments, statusFilter, debouncedSearch]);

  const days = groupByAssignmentDay(filtered);

  return (
    <div className="recruiter-modal-overlay" onClick={onClose}>
      <div className="recruiter-modal" onClick={e => e.stopPropagation()}>
        <div className="recruiter-modal-head">
          <div>
            <h3>{recruiterName}</h3>
            <p>{assignments.length} total assignments</p>
          </div>
          <button type="button" className="drawer-close" onClick={onClose}><i className="ti ti-x" /></button>
        </div>

        <div className="recruiter-modal-toolbar">
          <input
            className="assign-input"
            placeholder="Search drivers…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoFocus
          />
          <div className="filter-tabs">
            {(['all', 'pending', 'completed'] as const).map(t => (
              <button
                key={t}
                type="button"
                className={`ftab${statusFilter === t ? ' active' : ''}`}
                onClick={() => setStatusFilter(t)}
              >
                {t === 'all' ? 'All' : t === 'pending' ? 'Open' : 'Done'}
              </button>
            ))}
          </div>
        </div>

        <div className="recruiter-modal-body">
          {filtered.length === 0 ? (
            <p className="assignments-empty-inline">No drivers match.</p>
          ) : (
            days.map(day => (
              <section key={day.label} className="recruiter-modal-day">
                <h4>{day.label} <span className="assignment-day-count">{day.items.length}</span></h4>
                <ul className="recruiter-modal-list">
                  {day.items.map(a => {
                    const st = a.candidate ? getStage(a.candidate.stage) : null;
                    return (
                      <li key={a.id}>
                        <button type="button" className="assignment-day-row" onClick={() => onSelectCandidate(a.candidate_id)}>
                          <span className="assignment-day-name">{candidateName(a)}</span>
                          <span className="assignment-day-meta">{st?.label}</span>
                          <span className={`assign-status assign-status-${a.status}`}>
                            {a.status === 'pending' ? 'Open' : 'Done'}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
