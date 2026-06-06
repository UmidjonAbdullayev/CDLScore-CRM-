import { useEffect, useState } from 'react';
import type { CrmDriverListRow, CrmUser } from '../lib/types';
import { getStage } from '../lib/stages';
import { StatsGrid } from './StatsGrid';
import type { CrmTheme } from '../lib/theme';
import { THEME_OPTIONS, applyTheme } from '../lib/theme';
import {
  FONT_SIZE_DEFAULT, FONT_SIZE_MAX, FONT_SIZE_MIN,
  applyFontSizePx,
} from '../lib/fontScale';
import { CarrierProfilePage } from './CarrierProfilePage';
import { fetchDriverPage } from '../lib/candidates';

interface Stats {
  total: number;
  pipeline: number;
  hired: number;
  drugTests: number;
  avgScore: number;
}

interface Props {
  view: 'reports' | 'alerts' | 'carriers' | 'settings';
  stageCounts: Record<string, number>;
  stats: Stats;
  crmUser: CrmUser;
  theme: CrmTheme;
  onThemeChange: (t: CrmTheme) => void;
  fontSizePx: number;
  onFontSizePxChange: (px: number) => void;
  onSelect: (id: string) => void;
  onSignOut: () => void;
}

export function CrmViews({
  view, stageCounts, stats, crmUser, theme, onThemeChange, fontSizePx, onFontSizePxChange, onSelect, onSignOut,
}: Props) {
  const [alertRows, setAlertRows] = useState<CrmDriverListRow[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);

  useEffect(() => {
    if (view !== 'alerts') return;
    setAlertsLoading(true);
    fetchDriverPage({ page: 0, pageSize: 100, stageFilter: 'alerts', sourceFilter: 'all' })
      .then(p => setAlertRows(p.rows))
      .finally(() => setAlertsLoading(false));
  }, [view]);

  if (view === 'reports') {
    const stages = Object.entries(stageCounts).sort((a, b) => b[1] - a[1]);
    const hireRate = stats.total ? Math.round((stats.hired / stats.total) * 100) : 0;
    return (
      <div className="view-page">
        <StatsGrid stats={stats} />
        <div className="reports-grid">
          <div className="widget-card">
            <div className="widget-title">Hire Rate</div>
            <div className="report-big">{hireRate}%</div>
            <div className="report-sub">{stats.hired} of {stats.total} drivers hired</div>
          </div>
          <div className="widget-card">
            <div className="widget-title">Avg CDL Score</div>
            <div className="report-big">{stats.avgScore || '—'}</div>
            <div className="report-sub">Across linked CDL Score profiles</div>
          </div>
          <div className="widget-card report-wide">
            <div className="widget-title">Pipeline by Stage</div>
            {stages.length === 0 ? (
              <div className="empty-state">No drivers yet</div>
            ) : (
              <div className="stage-bars">
                {stages.map(([stage, count]) => {
                  const st = getStage(stage as CrmDriverListRow['stage']);
                  const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
                  return (
                    <div key={stage} className="stage-bar-row">
                      <span className="stage-bar-label">{st.label}</span>
                      <div className="stage-bar-track"><div className="stage-bar-fill" style={{ width: `${pct}%`, background: st.color }} /></div>
                      <span className="stage-bar-count">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'alerts') {
    return (
      <div className="view-page">
        <p className="view-desc">Flags, drug tests, and items needing attention.</p>
        {alertsLoading ? (
          <div className="login-page" style={{ minHeight: 120 }}><div className="spinner" /></div>
        ) : (
          <div className="task-list">
            {alertRows.length === 0 ? (
              <div className="empty-state">No alerts right now.</div>
            ) : alertRows.map(c => {
              const st = getStage(c.stage);
              const reason =
                c.cdl_flag === 'red' ? 'High risk flag' :
                c.cdl_flag === 'yellow' ? 'Verify first flag' :
                c.stage === 'drug_failed' ? 'Drug test failed' :
                'Drug test pending';
              return (
                <button key={c.id} type="button" className="task-row alert-row" onClick={() => onSelect(c.id)}>
                  <span className="activity-icon" style={{
                    background: c.cdl_flag === 'red' ? 'rgba(239,68,68,.15)' : 'rgba(245,158,11,.15)',
                    color: c.cdl_flag === 'red' ? '#ef4444' : '#f59e0b',
                  }}>
                    <i className="ti ti-alert-triangle" />
                  </span>
                  <div className="task-body">
                    <div className="task-name">{c.full_name}</div>
                    <div className="task-meta">{reason} · {st.label}</div>
                  </div>
                  <i className="ti ti-chevron-right task-chevron" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (view === 'carriers') {
    return <CarrierProfilePage crmUser={crmUser} />;
  }

  return (
    <div className="view-page">
      <div className="widget-card">
        <div className="widget-title">Appearance</div>
        <p className="view-desc">Light is the default day theme (matches CDL Score). Night uses a dark navy workspace for low-light use.</p>
        <div className="theme-grid">
          {THEME_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              className={`theme-card${theme === opt.id ? ' active' : ''}`}
              onClick={() => { applyTheme(opt.id); onThemeChange(opt.id); }}
            >
              <div className={`theme-preview theme-preview-${opt.id}`} />
              <div className="theme-card-label">{opt.label}</div>
              <div className="theme-card-desc">{opt.description}</div>
            </button>
          ))}
        </div>
      </div>
      <div className="widget-card" style={{ marginTop: 18 }}>
        <div className="widget-title">Text size</div>
        <p className="view-desc">Slide to adjust text size — each step changes all text by 1px (default {FONT_SIZE_DEFAULT}px).</p>
        <div className="font-size-slider-row">
          <input
            type="range"
            className="font-size-slider"
            min={FONT_SIZE_MIN}
            max={FONT_SIZE_MAX}
            step={1}
            value={fontSizePx}
            aria-label="Text size"
            aria-valuemin={FONT_SIZE_MIN}
            aria-valuemax={FONT_SIZE_MAX}
            aria-valuenow={fontSizePx}
            onInput={e => {
              const px = Number(e.currentTarget.value);
              applyFontSizePx(px);
              onFontSizePxChange(px);
            }}
          />
          <span className="font-size-value">{fontSizePx}px</span>
        </div>
        <div className="font-size-labels">
          <span>{FONT_SIZE_MIN}px</span>
          <span>{FONT_SIZE_DEFAULT}px default</span>
          <span>{FONT_SIZE_MAX}px</span>
        </div>
      </div>
      <div className="widget-card" style={{ marginTop: 18 }}>
        <div className="widget-title">Account</div>
        <div className="d-grid">
          <div className="d-field"><div className="d-field-label">Name</div><div className="d-field-val">{crmUser.full_name}</div></div>
          <div className="d-field"><div className="d-field-label">Role</div><div className="d-field-val">{crmUser.role}</div></div>
        </div>
        <button type="button" className="btn btn-ghost" style={{ marginTop: 16 }} onClick={onSignOut}>
          <i className="ti ti-logout" /> Sign Out
        </button>
      </div>
    </div>
  );
}
