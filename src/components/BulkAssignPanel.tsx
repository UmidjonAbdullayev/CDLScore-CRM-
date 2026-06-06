import { useCallback, useEffect, useState } from 'react';
import type { CrmDriverListRow, CrmDriversPage, CrmTeamMember } from '../lib/types';
import type { DriverListQuery } from '../lib/candidates';
import { DRIVER_PAGE_SIZE } from '../lib/candidates';
import { getStage } from '../lib/stages';
import { useDebouncedValue } from '../lib/useDebouncedValue';
import { Pagination } from './Pagination';

interface Props {
  recruiters: CrmTeamMember[];
  onFetchPage: (query: DriverListQuery) => Promise<CrmDriversPage>;
  onBulkAssign: (candidateIds: string[], assigneeId: string, instructions: string) => Promise<number>;
}

export function BulkAssignPanel({ onFetchPage, recruiters, onBulkAssign }: Props) {
  const [filter, setFilter] = useState('');
  const debouncedFilter = useDebouncedValue(filter, 300);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [assigneeId, setAssigneeId] = useState('');
  const [instructions, setInstructions] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<CrmDriverListRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const loadPage = useCallback(async () => {
    setLoading(true);
    try {
      const result = await onFetchPage({
        page,
        pageSize: DRIVER_PAGE_SIZE,
        search: debouncedFilter,
        stageFilter: 'all',
        sourceFilter: 'all',
        unassignedOnly: true,
      });
      setRows(result.rows);
      setTotalCount(result.total_count);
      setTotalPages(result.total_pages);
    } finally {
      setLoading(false);
    }
  }, [onFetchPage, page, debouncedFilter]);

  useEffect(() => {
    setPage(0);
  }, [debouncedFilter]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  const allPageSelected = rows.length > 0 && rows.every(c => selected.has(c.id));

  const toggle = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllOnPage = () => {
    setSelected(prev => {
      const next = new Set(prev);
      if (allPageSelected) {
        for (const c of rows) next.delete(c.id);
      } else {
        for (const c of rows) next.add(c.id);
      }
      return next;
    });
  };

  const handleAssign = async () => {
    if (!assigneeId || selected.size === 0) return;
    setAssigning(true);
    const n = await onBulkAssign([...selected], assigneeId, instructions.trim());
    setAssigning(false);
    if (n > 0) {
      setSelected(new Set());
      setInstructions('');
      loadPage();
    }
  };

  const selectedCount = selected.size;

  return (
    <div className="assignments-panel bulk-assign-panel">
      <div className="assignments-panel-title">
        <i className="ti ti-users-group" /> Bulk assign drivers
        {selectedCount > 0 && <span className="bulk-selected-count">{selectedCount} selected</span>}
      </div>

      <div className="bulk-assign-toolbar">
        <input
          className="assign-input bulk-search-input"
          placeholder="Search name, phone, DOT#…"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
        <button type="button" className="btn btn-ghost" style={{ fontSize: 12 }} onClick={selectAllOnPage} disabled={rows.length === 0}>
          {allPageSelected ? 'Deselect page' : 'Select page'}
        </button>
        <span className="bulk-assign-meta">
          {loading ? 'Loading…' : `${totalCount.toLocaleString()} unassigned`}
        </span>
      </div>

      <div className={`bulk-driver-list${loading ? ' table-scroll-loading' : ''}`}>
        {loading && (
          <div className="table-loading-overlay" style={{ minHeight: 80 }}>
            <div className="spinner" />
          </div>
        )}
        {!loading && rows.length === 0 ? (
          <div className="assignments-empty-inline">No drivers found</div>
        ) : (
          rows.map(c => {
            const st = getStage(c.stage);
            const isSelected = selected.has(c.id);
            return (
              <label key={c.id} className={`bulk-driver-row${isSelected ? ' selected' : ''}`}>
                <input type="checkbox" checked={isSelected} onChange={() => toggle(c.id)} />
                <span className="bulk-driver-name">{c.full_name}</span>
                <span className="bulk-driver-meta">{st.label}</span>
                <span className="bulk-driver-meta">{c.dot_number ? `DOT ${c.dot_number}` : 'No DOT'}</span>
                <span className="bulk-driver-meta">{c.phone ?? '—'}</span>
              </label>
            );
          })
        )}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={DRIVER_PAGE_SIZE}
        loading={loading}
        onPageChange={setPage}
      />

      <div className="bulk-assign-footer">
        <select className="assign-input" value={assigneeId} onChange={e => setAssigneeId(e.target.value)}>
          <option value="">Assign to recruiter…</option>
          {recruiters.map(r => (
            <option key={r.id} value={r.id}>{r.full_name}</option>
          ))}
        </select>
        <input
          className="assign-input"
          placeholder="Instructions (optional)"
          value={instructions}
          onChange={e => setInstructions(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-gold"
          disabled={assigning || !assigneeId || selectedCount === 0}
          onClick={handleAssign}
        >
          {assigning ? 'Assigning…' : `Assign ${selectedCount || 0}`}
        </button>
      </div>
    </div>
  );
}
