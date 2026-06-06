import { useMemo } from 'react';
import type { CrmDriverListRow, Flag, DriverFollowUpFilter, DriverSortBy, DriverSourceFilter, DriverStageFilter } from '../lib/types';
import { Pagination } from './Pagination';
import { DriverFilterBar } from './DriverFilterBar';
import { getStage, initials, scoreColor, formatDate } from '../lib/stages';

interface Props {
  candidates: CrmDriverListRow[];
  totalCount?: number;
  page?: number;
  totalPages?: number;
  pageSize?: number;
  loading?: boolean;
  onPageChange?: (page: number) => void;
  filter: DriverStageFilter;
  sourceFilter?: DriverSourceFilter;
  followUpFilter?: DriverFollowUpFilter;
  sortBy?: DriverSortBy;
  isArchivedView?: boolean;
  onFilterChange: (f: DriverStageFilter) => void;
  onSourceFilterChange?: (f: DriverSourceFilter) => void;
  onFollowUpFilterChange?: (f: DriverFollowUpFilter) => void;
  onSortChange?: (f: DriverSortBy) => void;
  onClearFilters?: () => void;
  hideFilters?: boolean;
  onSelect: (id: string) => void;
  onOpenCdlScore: () => void;
  onImport?: () => void;
  showImport?: boolean;
  showSourceFilters?: boolean;
  showAssignee?: boolean;
  selectable?: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  onTogglePageSelect?: () => void;
  title?: string;
}

function needsCdlLink(c: CrmDriverListRow) {
  return !!c.cdl_link_pending;
}

function flagBadge(flag: Flag | null | undefined) {
  if (flag === 'green') return <span className="flag" style={{ background: 'rgba(34,197,94,.12)', color: '#22c55e' }}><i className="ti ti-circle-check" style={{ fontSize: 12 }} /> Safe Hire</span>;
  if (flag === 'yellow') return <span className="flag" style={{ background: 'rgba(245,158,11,.12)', color: '#f59e0b' }}><i className="ti ti-alert-triangle" style={{ fontSize: 12 }} /> Verify First</span>;
  if (flag === 'red') return <span className="flag" style={{ background: 'rgba(239,68,68,.12)', color: '#ef4444' }}><i className="ti ti-ban" style={{ fontSize: 12 }} /> Do Not Hire</span>;
  return <span style={{ color: 'var(--text3)', fontSize: 12 }}>—</span>;
}

export function DriverTable({
  candidates, totalCount,
  page = 0, totalPages = 1, pageSize = 100, loading = false, onPageChange,
  filter, sourceFilter = 'all', followUpFilter = 'all', sortBy = 'updated_desc', isArchivedView = false,
  onFilterChange, onSourceFilterChange, onFollowUpFilterChange, onSortChange, onClearFilters, hideFilters = false,
  onSelect, onOpenCdlScore, onImport, showImport, showSourceFilters = true, showAssignee = false,
  selectable = false, selectedIds, onToggleSelect, onTogglePageSelect, title = 'All Drivers',
}: Props) {
  const selected = selectedIds ?? new Set<string>();
  const allPageSelected = useMemo(
    () => candidates.length > 0 && candidates.every(c => selected.has(c.id)),
    [candidates, selected],
  );
  const colSpan = (showAssignee ? 11 : 10) + (selectable ? 1 : 0);

  return (
    <div className="table-wrap">
      <div className="table-header">
        <div className="table-title">
          <i className="ti ti-users" style={{ color: 'var(--gold)', marginRight: 8 }} />
          {title}
          {totalCount != null && <span className="table-count">({totalCount.toLocaleString()})</span>}
        </div>
        <div className="table-header-actions">
          {showImport && onImport && !isArchivedView && (
            <button type="button" className="btn btn-ghost" style={{ fontSize: 12 }} onClick={onImport}>
              <i className="ti ti-upload" /> Import CSV/Excel
            </button>
          )}
        </div>
      </div>

      {!hideFilters && !isArchivedView && (
        <DriverFilterBar
          stageFilter={filter}
          sourceFilter={sourceFilter}
          followUpFilter={followUpFilter}
          sortBy={sortBy}
          showSourceFilters={showSourceFilters}
          onStageChange={onFilterChange}
          onSourceChange={f => onSourceFilterChange?.(f)}
          onFollowUpChange={f => onFollowUpFilterChange?.(f)}
          onSortChange={f => onSortChange?.(f)}
          onClear={() => onClearFilters?.()}
        />
      )}

      <div className={`table-scroll${loading ? ' table-scroll-loading' : ''}`}>
        {loading && (
          <div className="table-loading-overlay">
            <div className="spinner" />
          </div>
        )}
        <table>
          <thead>
            <tr>
              {selectable && (
                <th className="th-check">
                  <input
                    type="checkbox"
                    checked={allPageSelected && candidates.length > 0}
                    disabled={candidates.length === 0 || loading}
                    onChange={() => onTogglePageSelect?.()}
                    aria-label={allPageSelected ? 'Deselect all on page' : 'Select all on page'}
                  />
                </th>
              )}
              <th>Driver</th>
              <th>CDL</th>
              <th>Stage</th>
              <th>CDL Score</th>
              <th>Flag</th>
              <th>Phone</th>
              {showAssignee && <th>Recruiter</th>}
              <th>Last edited</th>
              <th>Added</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading && candidates.length === 0 ? (
              <tr><td colSpan={colSpan} style={{ textAlign: 'center', color: 'var(--text3)', padding: 32 }}>No drivers match your filters</td></tr>
            ) : candidates.map(c => {
              const st = getStage(c.stage);
              const color = c.avatar_color ?? '#3b82f6';
              const sc = c.cdl_score ?? 0;
              const scColor = c.cdl_score != null ? scoreColor(sc) : 'var(--text3)';
              const linkPending = needsCdlLink(c);
              const syncing = !c.cdl_driver_id && !linkPending && c.cdl_score == null;
              const isSelected = selected.has(c.id);
              return (
                <tr
                  key={c.id}
                  className={`driver-row${isSelected ? ' driver-row-selected' : ''}`}
                  onClick={() => onSelect(c.id)}
                  title="Open driver details"
                >
                  {selectable && (
                    <td className="td-check" onClick={e => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect?.(c.id)}
                      />
                    </td>
                  )}
                  <td>
                    <div className="driver-cell">
                      <div className="driver-av" style={{ background: `${color}22`, color }}>{initials(c.full_name)}</div>
                      <div>
                        <div className="driver-name">{c.full_name}</div>
                        <div className="driver-id">{c.dot_number ? `DOT# ${c.dot_number}` : 'No DOT#'}</div>
                      </div>
                    </div>
                  </td>
                  <td><span style={{ fontWeight: 500, color: 'var(--text)' }}>{c.cdl_class}</span><span style={{ color: 'var(--text3)', marginLeft: 5 }}>· {c.state ?? '—'}</span></td>
                  <td><span className="status-badge" style={{ background: `${st.color}18`, color: st.color }}><span className="badge-dot" style={{ background: st.color }} />{st.label}</span></td>
                  <td>
                    {c.cdl_score != null ? (
                      <div className="score-bar-wrap">
                        <div className="score-bar"><div className="score-fill" style={{ width: `${sc}%`, background: scColor }} /></div>
                        <span className="score-num" style={{ color: scColor }}>{sc}</span>
                      </div>
                    ) : linkPending ? (
                      <span className="score-link-pending">Not linked</span>
                    ) : (
                      <span style={{ color: 'var(--text3)', fontSize: 12 }} className={syncing ? 'score-syncing' : ''}>
                        {syncing ? 'Loading…' : '—'}
                      </span>
                    )}
                  </td>
                  <td>{linkPending ? <span className="score-link-pending">—</span> : syncing ? <span style={{ color: 'var(--text3)', fontSize: 12 }}>Loading…</span> : flagBadge(c.cdl_flag)}</td>
                  <td style={{ color: 'var(--text2)', fontSize: 12 }}>{c.phone ?? '—'}</td>
                  {showAssignee && (
                    <td style={{ fontSize: 12, color: 'var(--text2)' }}>
                      {c.assignee_name ? (
                        <span className="assignee-pill"><i className="ti ti-user" /> {c.assignee_name}</span>
                      ) : '—'}
                    </td>
                  )}
                  <td style={{ color: 'var(--text3)', fontSize: 12 }}>{formatDate(c.updated_at)}</td>
                  <td style={{ color: 'var(--text3)', fontSize: 12 }}>{formatDate(c.created_at)}</td>
                  <td>
                    <div className="action-cell" onClick={e => e.stopPropagation()}>
                      <div className="row-btn" title="View details" onClick={() => onSelect(c.id)}><i className="ti ti-eye" /></div>
                      {!isArchivedView && <div className="row-btn cdl-btn" title="CDL Score" onClick={onOpenCdlScore}><i className="ti ti-chart-bar" /></div>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {onPageChange && totalCount != null && totalCount > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          loading={loading}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
