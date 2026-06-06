import { useMemo, useState } from 'react';
import type { CrmAssignment, CrmTeamMember } from '../lib/types';
import { getStage } from '../lib/stages';
import { useDebouncedValue } from '../lib/useDebouncedValue';

interface Props {
  assignments: CrmAssignment[];
  recruiters: CrmTeamMember[];
  onBulkUnassign: (assignmentIds: string[]) => Promise<number>;
}

function candidateName(a: CrmAssignment) {
  const c = a.candidate;
  if (!c) return 'Unknown driver';
  return `${c.first_name} ${c.last_name}`;
}

export function BulkUnassignPanel({ assignments, recruiters, onBulkUnassign }: Props) {
  const [recruiterFilter, setRecruiterFilter] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [working, setWorking] = useState(false);

  const openAssignments = useMemo(() => {
    let list = assignments.filter(a => a.status === 'pending');
    if (recruiterFilter) list = list.filter(a => a.assignee_id === recruiterFilter);
    const q = debouncedSearch.toLowerCase().trim();
    if (!q) return list;
    return list.filter(a => {
      const name = candidateName(a).toLowerCase();
      return name.includes(q) || (a.candidate?.phone ?? '').includes(q);
    });
  }, [assignments, recruiterFilter, debouncedSearch]);

  const allSelected = openAssignments.length > 0 && openAssignments.every(a => selected.has(a.id));

  const toggle = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    setSelected(prev => {
      const next = new Set(prev);
      if (allSelected) {
        for (const a of openAssignments) next.delete(a.id);
      } else {
        for (const a of openAssignments) next.add(a.id);
      }
      return next;
    });
  };

  const handleUnassign = async () => {
    if (selected.size === 0) return;
    setWorking(true);
    const n = await onBulkUnassign([...selected]);
    setWorking(false);
    if (n > 0) setSelected(new Set());
  };

  return (
    <div className="assignments-panel bulk-assign-panel">
      <div className="assignments-panel-title">
        <i className="ti ti-user-minus" /> Bulk unassign
        {selected.size > 0 && <span className="bulk-selected-count">{selected.size} selected</span>}
      </div>
      <p className="recruiter-team-hint">Remove open assignments so drivers appear again in bulk / quick assign.</p>

      <div className="bulk-assign-toolbar">
        <select className="assign-input" value={recruiterFilter} onChange={e => setRecruiterFilter(e.target.value)}>
          <option value="">All recruiters</option>
          {recruiters.map(r => (
            <option key={r.id} value={r.id}>{r.full_name}</option>
          ))}
        </select>
        <input
          className="assign-input bulk-search-input"
          placeholder="Search driver…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button type="button" className="btn btn-ghost" style={{ fontSize: 12 }} onClick={selectAll} disabled={openAssignments.length === 0}>
          {allSelected ? 'Deselect all' : 'Select all shown'}
        </button>
      </div>

      <div className="bulk-driver-list">
        {openAssignments.length === 0 ? (
          <div className="assignments-empty-inline">No open assignments to remove.</div>
        ) : (
          openAssignments.map(a => {
            const st = a.candidate ? getStage(a.candidate.stage) : null;
            return (
              <label key={a.id} className={`bulk-driver-row${selected.has(a.id) ? ' selected' : ''}`}>
                <input type="checkbox" checked={selected.has(a.id)} onChange={() => toggle(a.id)} />
                <span className="bulk-driver-name">{candidateName(a)}</span>
                <span className="bulk-driver-meta">{a.assignee?.full_name ?? '—'}</span>
                <span className="bulk-driver-meta">{st?.label}</span>
              </label>
            );
          })
        )}
      </div>

      <div className="bulk-assign-footer">
        <button
          type="button"
          className="btn btn-ghost"
          style={{ color: 'var(--red)', borderColor: 'rgba(239,68,68,.4)' }}
          disabled={working || selected.size === 0}
          onClick={handleUnassign}
        >
          {working ? 'Removing…' : `Unassign ${selected.size || 0}`}
        </button>
      </div>
    </div>
  );
}
