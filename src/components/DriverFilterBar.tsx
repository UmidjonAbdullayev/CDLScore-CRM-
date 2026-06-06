import type { DriverFollowUpFilter, DriverSortBy, DriverSourceFilter, DriverStageFilter } from '../lib/types';
import { STAGES } from '../lib/stages';

interface Props {
  stageFilter: DriverStageFilter;
  sourceFilter: DriverSourceFilter;
  followUpFilter: DriverFollowUpFilter;
  sortBy: DriverSortBy;
  showSourceFilters?: boolean;
  onStageChange: (v: DriverStageFilter) => void;
  onSourceChange: (v: DriverSourceFilter) => void;
  onFollowUpChange: (v: DriverFollowUpFilter) => void;
  onSortChange: (v: DriverSortBy) => void;
  onClear: () => void;
}

const QUICK_STAGES: { key: DriverStageFilter; label: string }[] = [
  { key: 'all', label: 'All stages' },
  { key: 'active', label: 'Active' },
  { key: 'pipeline', label: 'In pipeline' },
  { key: 'hired', label: 'Hired' },
  { key: 'alerts', label: 'Needs attention' },
];

const FOLLOW_UP_OPTIONS: { key: DriverFollowUpFilter; label: string }[] = [
  { key: 'all', label: 'Any follow-up' },
  { key: 'upcoming', label: 'Upcoming follow-up' },
  { key: 'past', label: 'Overdue follow-up' },
  { key: 'none', label: 'No follow-up scheduled' },
];

const SORT_OPTIONS: { key: DriverSortBy; label: string }[] = [
  { key: 'updated_desc', label: 'Last edited (newest)' },
  { key: 'updated_asc', label: 'Last edited (oldest)' },
  { key: 'created_desc', label: 'Date added (newest)' },
  { key: 'created_asc', label: 'Date added (oldest)' },
];

export function DriverFilterBar({
  stageFilter, sourceFilter, followUpFilter, sortBy, showSourceFilters = true,
  onStageChange, onSourceChange, onFollowUpChange, onSortChange, onClear,
}: Props) {
  const hasCustom = stageFilter !== 'all' || sourceFilter !== 'all' || followUpFilter !== 'all' || sortBy !== 'updated_desc';

  return (
    <div className="driver-filter-bar">
      <div className="driver-filter-row">
        <label className="driver-filter-label">Stage</label>
        <select
          className="assign-input driver-filter-select"
          value={QUICK_STAGES.some(q => q.key === stageFilter) ? stageFilter : stageFilter}
          onChange={e => onStageChange(e.target.value as DriverStageFilter)}
        >
          <optgroup label="Quick filters">
            {QUICK_STAGES.map(o => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </optgroup>
          <optgroup label="Every stage">
            {STAGES.map(s => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </optgroup>
        </select>

        <label className="driver-filter-label">Follow-ups</label>
        <select
          className="assign-input driver-filter-select"
          value={followUpFilter}
          onChange={e => onFollowUpChange(e.target.value as DriverFollowUpFilter)}
        >
          {FOLLOW_UP_OPTIONS.map(o => (
            <option key={o.key} value={o.key}>{o.label}</option>
          ))}
        </select>

        <label className="driver-filter-label">Sort</label>
        <select
          className="assign-input driver-filter-select"
          value={sortBy}
          onChange={e => onSortChange(e.target.value as DriverSortBy)}
        >
          {SORT_OPTIONS.map(o => (
            <option key={o.key} value={o.key}>{o.label}</option>
          ))}
        </select>

        {showSourceFilters && (
          <>
            <label className="driver-filter-label">Source</label>
            <select
              className="assign-input driver-filter-select"
              value={sourceFilter}
              onChange={e => onSourceChange(e.target.value as DriverSourceFilter)}
            >
              <option value="all">All sources</option>
              <option value="manual">Added manually</option>
              <option value="imported">From file</option>
            </select>
          </>
        )}

        {hasCustom && (
          <button type="button" className="btn btn-ghost driver-filter-clear" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
