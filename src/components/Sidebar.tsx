import type { CrmUser } from '../lib/types';
import type { CrmView } from '../lib/views';
import { initials } from '../lib/stages';

interface Props {
  crmUser: CrmUser;
  activeView: CrmView;
  driverCount: number;
  alertCount: number;
  assignmentCount?: number;
  taskCount?: number;
  followUpCount?: number;
  notificationCount?: number;
  isAdmin?: boolean;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  onNavigate: (view: CrmView) => void;
  onOpenCdlScore: () => void;
}

export function Sidebar({
  crmUser, activeView, driverCount, alertCount, assignmentCount = 0, taskCount = 0,
  followUpCount = 0, notificationCount = 0, mobileOpen = false, onMobileClose,
  onNavigate, onOpenCdlScore,
}: Props) {
  const go = (fn: () => void) => {
    fn();
    onMobileClose?.();
  };

  const item = (view: CrmView, icon: string, label: string, badge?: number, badgeRed?: boolean) => (
    <button
      type="button"
      className={`nav-item${activeView === view ? ' active' : ''}`}
      onClick={() => go(() => onNavigate(view))}
    >
      <i className={`ti ${icon}`} />
      {label}
      {badge != null && badge > 0 && (
        <span className={`nav-badge${badgeRed ? ' nav-badge-red' : ''}`}>{badge}</span>
      )}
    </button>
  );

  return (
    <>
      <div
        className={`sidebar-backdrop${mobileOpen ? ' visible' : ''}`}
        onClick={onMobileClose}
        aria-hidden={!mobileOpen}
      />
      <div className={`sidebar${mobileOpen ? ' open' : ''}`}>
      <div className="logo">
        <div className="logo-mark">CDL<span>Score</span> CRM</div>
        <div className="logo-sub">Driver Management</div>
        {onMobileClose && (
          <button type="button" className="sidebar-close" onClick={onMobileClose} aria-label="Close menu">
            <i className="ti ti-x" />
          </button>
        )}
      </div>
      <div className="nav">
        <div className="nav-label">Main</div>
        {item('dashboard', 'ti-layout-dashboard', 'Dashboard')}
        {item('drivers', 'ti-users', 'Drivers', driverCount)}
        <button
          type="button"
          className={`nav-item nav-item-assignments${activeView === 'assignments' ? ' active' : ''}`}
          onClick={() => onNavigate('assignments')}
        >
          <i className="ti ti-clipboard-check" />
          Assignments
          {assignmentCount > 0 && (
            <span className="nav-badge nav-badge-assign">{assignmentCount}</span>
          )}
        </button>
        {item('tasks', 'ti-clipboard-list', 'Tasks', taskCount)}
        {item('followups', 'ti-calendar-event', 'Follow-ups', followUpCount)}
        {item('notifications', 'ti-bell-ringing', 'Notifications', notificationCount, notificationCount > 0)}

        <div className="nav-label">Tools</div>
        {item('leaderboard', 'ti-trophy', 'Leaderboard')}
        {item('reports', 'ti-file-analytics', 'Reports')}
        {item('alerts', 'ti-bell', 'Alerts', alertCount, true)}
        {item('carriers', 'ti-building-factory-2', 'Carriers')}
        <button type="button" className="nav-item" onClick={() => go(onOpenCdlScore)}>
          <i className="ti ti-external-link" />
          CDL Score ↗
        </button>

        {item('archived', 'ti-archive', 'Archived')}

        <div className="nav-label">Settings</div>
        {item('settings', 'ti-settings', 'Settings')}
      </div>
      <div className="sidebar-bottom">
        <div className="user-row">
          <div className="user-av">{initials(crmUser.full_name)}</div>
          <div>
            <div className="user-name">{crmUser.full_name.split(' ')[0]} {crmUser.full_name.split(' ')[1]?.[0] ?? ''}.</div>
            <div className="user-role">{crmUser.role === 'admin' ? 'Recruiter · Admin' : 'Recruiter'}</div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
