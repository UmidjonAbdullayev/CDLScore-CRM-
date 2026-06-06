import type { CrmActivity, CrmDashboardStats } from '../lib/types';
import { getStage, relativeTime } from '../lib/stages';

interface Props {
  upcoming: CrmDashboardStats['upcoming'];
  activities: CrmActivity[];
  onSelect?: (id: string) => void;
}

const UPCOMING_ICONS: Record<string, string> = {
  drug_ordered: '#a855f7', drug_ongoing: '#a855f7',
  orientation: '#f97316', background: '#3b82f6',
  road_test: '#14b8a6', mvr: '#6366f1',
};

export function RightColumn({ upcoming, activities, onSelect }: Props) {
  return (
    <div className="right-col">
      <div className="widget-card">
        <div className="widget-title">
          <span><i className="ti ti-calendar" style={{ color: 'var(--gold)', marginRight: 7 }} />Upcoming</span>
          <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'inherit', fontWeight: 400 }}>Today</span>
        </div>
        {upcoming.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>No upcoming items</div>
        ) : upcoming.map(c => {
          const dot = UPCOMING_ICONS[c.stage] ?? getStage(c.stage).color;
          return (
            <div key={c.id} className="mini-driver" style={{ cursor: onSelect ? 'pointer' : undefined }} onClick={() => onSelect?.(c.id)}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: dot, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)' }}>{c.first_name[0]}. {c.last_name} – {getStage(c.stage).label}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{c.cdl_class} · {c.state ?? '—'}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="widget-card">
        <div className="widget-title"><span><i className="ti ti-activity" style={{ color: 'var(--gold)', marginRight: 7 }} />Recent Activity</span></div>
        {activities.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>Activity will appear here</div>
        ) : activities.map(a => (
          <div key={a.id} className="activity-item">
            <div className="activity-icon" style={{ background: `${a.icon_color}22`, color: a.icon_color }}>
              <i className={`ti ${a.icon.startsWith('ti-') ? a.icon : 'ti-activity'}`} />
            </div>
            <div className="activity-text">{a.message}</div>
            <div className="activity-time">{relativeTime(a.created_at)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
