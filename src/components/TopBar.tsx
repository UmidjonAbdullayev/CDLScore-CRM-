import type { CrmView } from '../lib/views';
import { VIEW_TITLES } from '../lib/views';

interface Props {
  view: CrmView;
  search: string;
  onSearchChange: (v: string) => void;
  onAddDriver: () => void;
  showSearch?: boolean;
  showAddDriver?: boolean;
  onImport?: () => void;
  showImport?: boolean;
  onMenuOpen?: () => void;
}

export function TopBar({
  view, search, onSearchChange, onAddDriver, showSearch = true, showAddDriver = true, onImport, showImport,
  onMenuOpen,
}: Props) {
  return (
    <div className="topbar">
      {onMenuOpen && (
        <button
          type="button"
          className="topbar-menu-btn icon-btn"
          onClick={onMenuOpen}
          aria-label="Open menu"
        >
          <i className="ti ti-menu-2" />
        </button>
      )}
      <div className="topbar-primary">
        <div className="page-title">{VIEW_TITLES[view]}</div>
        {showSearch && (
          <div className="search-bar">
            <i className="ti ti-search" />
            <input
              type="text"
              placeholder="Search drivers, DOT#, CDL..."
              value={search}
              onChange={e => onSearchChange(e.target.value)}
            />
          </div>
        )}
      </div>
      {(showImport || showAddDriver) && (
        <div className="topbar-right">
          {showImport && onImport && (
            <button type="button" className="btn btn-ghost" onClick={onImport}>
              <i className="ti ti-upload" />
              <span className="btn-text">Import</span>
            </button>
          )}
          {showAddDriver && (
            <button type="button" className="btn btn-gold" onClick={onAddDriver}>
              <i className="ti ti-plus" />
              <span className="btn-text">Add Driver</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
