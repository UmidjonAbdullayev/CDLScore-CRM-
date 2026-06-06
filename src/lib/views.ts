export type CrmView =
  | 'dashboard' | 'drivers' | 'archived' | 'assignments' | 'tasks' | 'followups'
  | 'notifications' | 'leaderboard' | 'reports' | 'alerts' | 'carriers' | 'settings';

export const VIEW_TITLES: Record<CrmView, string> = {
  dashboard: 'Driver CRM',
  drivers: 'Drivers',
  archived: 'Archived Drivers',
  assignments: 'Assignments',
  tasks: 'Tasks',
  followups: 'Follow-ups',
  notifications: 'Notifications',
  leaderboard: 'Leaderboard',
  reports: 'Reports',
  alerts: 'Alerts',
  carriers: 'Carriers',
  settings: 'Settings',
};
