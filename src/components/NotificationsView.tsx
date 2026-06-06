import type { CrmNotificationItem } from '../lib/notifications';
import { formatDate } from '../lib/stages';

interface Props {
  items: CrmNotificationItem[];
  onDismiss: (key: string) => void;
  onOpenCandidate: (id: string) => void;
  onGoTasks: () => void;
  onGoAssignments: () => void;
  onGoFollowUps: () => void;
}

function kindIcon(kind: CrmNotificationItem['kind']) {
  if (kind === 'task') return 'ti-clipboard-list';
  if (kind === 'assignment') return 'ti-clipboard-check';
  return 'ti-calendar-event';
}

export function NotificationsView({ items, onDismiss, onOpenCandidate, onGoTasks, onGoAssignments, onGoFollowUps }: Props) {
  return (
    <div className="notifications-page">
      <div className="notifications-hero">
        <i className="ti ti-bell" />
        <div>
          <h2>Notifications</h2>
          <p>Upcoming tasks, open assignments, and follow-ups that need your attention.</p>
        </div>
        <span className="notifications-count">{items.length} active</span>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">You&apos;re all caught up — no reminders right now.</div>
      ) : (
        <div className="notifications-list">
          {items.map(n => (
            <article key={n.key} className={`notification-card${n.urgent ? ' urgent' : ''}`}>
              <div className="notification-icon">
                <i className={`ti ${kindIcon(n.kind)}`} />
              </div>
              <div className="notification-body">
                <div className="notification-title">{n.title}</div>
                <div className="notification-text">{n.body}</div>
                {n.due_at && (
                  <div className="notification-due">Due {formatDate(n.due_at)} · {new Date(n.due_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div>
                )}
                <div className="notification-actions">
                  {n.candidate_id && (
                    <button type="button" className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => onOpenCandidate(n.candidate_id!)}>
                      Open driver
                    </button>
                  )}
                  <button type="button" className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => {
                    if (n.kind === 'task') onGoTasks();
                    else if (n.kind === 'assignment') onGoAssignments();
                    else onGoFollowUps();
                  }}>
                    View section
                  </button>
                  <button type="button" className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => onDismiss(n.key)}>
                    Dismiss
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
