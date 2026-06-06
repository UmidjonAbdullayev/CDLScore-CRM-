import type { CrmDashboardStats } from '../lib/types';
import { PIPELINE_GROUPS, getStage } from '../lib/stages';

type Preview = CrmDashboardStats['pipeline_candidates'][number];

interface Props {
  candidates: Preview[];
  onSelect: (id: string) => void;
}

export function Pipeline({ candidates, onSelect }: Props) {
  return (
    <div className="pipeline-wrap">
      <div className="pipeline">
        {PIPELINE_GROUPS.map(group => {
          const inGroup = candidates.filter(c => group.stages.includes(c.stage));
          const display = inGroup.slice(0, 3);
          const extra = inGroup.length - display.length;
          return (
            <div key={group.label} className="pipe-stage">
              <div className="pipe-head">
                <span className="pipe-head-name" style={{ color: group.color }}>{group.label}</span>
                <span className="pipe-count" style={{ background: `${group.color}26`, color: group.color }}>{inGroup.length}</span>
              </div>
              <div className="pipe-body">
                {display.map(c => (
                  <div key={c.id} className="pipe-card" onClick={() => onSelect(c.id)}>
                    <div className="pipe-card-name">{c.first_name[0]}. {c.last_name}</div>
                    <div className="pipe-card-info">
                      <span className="pipe-dot" style={{ background: getStage(c.stage).color }} />
                      {c.cdl_class} · {c.state ?? '—'}
                    </div>
                  </div>
                ))}
                {extra > 0 && (
                  <div className="pipe-card">
                    <div className="pipe-card-name">+{extra} more</div>
                    <div className="pipe-card-info" style={{ color: 'var(--text3)' }}>View all →</div>
                  </div>
                )}
                {inGroup.length === 0 && (
                  <div className="pipe-card-info" style={{ padding: '8px 4px', color: 'var(--text3)' }}>Empty</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
