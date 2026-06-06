interface Props {
  stats: {
    total: number;
    pipeline: number;
    hired: number;
    drugTests: number;
    avgScore: number;
  };
}

export function StatsGrid({ stats }: Props) {
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-top">
          <div className="stat-icon" style={{ background: 'rgba(59,130,246,.12)', color: 'var(--blue)' }}><i className="ti ti-users" /></div>
        </div>
        <div className="stat-num">{stats.total}</div>
        <div className="stat-label">Total Drivers</div>
      </div>
      <div className="stat-card">
        <div className="stat-top">
          <div className="stat-icon" style={{ background: 'rgba(245,166,35,.12)', color: 'var(--gold)' }}><i className="ti ti-loader" /></div>
          <span className="stat-delta" style={{ background: 'rgba(245,166,35,.12)', color: 'var(--gold)' }}>Active</span>
        </div>
        <div className="stat-num">{stats.pipeline}</div>
        <div className="stat-label">In Pipeline</div>
      </div>
      <div className="stat-card">
        <div className="stat-top">
          <div className="stat-icon" style={{ background: 'rgba(34,197,94,.12)', color: 'var(--green)' }}><i className="ti ti-circle-check" /></div>
        </div>
        <div className="stat-num">{stats.hired}</div>
        <div className="stat-label">Hired</div>
      </div>
      <div className="stat-card">
        <div className="stat-top">
          <div className="stat-icon" style={{ background: 'rgba(168,85,247,.12)', color: 'var(--purple)' }}><i className="ti ti-flask" /></div>
          <span className="stat-delta" style={{ background: 'rgba(245,158,11,.12)', color: 'var(--amber)' }}>Pending</span>
        </div>
        <div className="stat-num">{stats.drugTests}</div>
        <div className="stat-label">Drug Tests</div>
      </div>
      <div className="stat-card">
        <div className="stat-top">
          <div className="stat-icon" style={{ background: 'rgba(20,184,166,.12)', color: 'var(--teal)' }}><i className="ti ti-chart-bar" /></div>
        </div>
        <div className="stat-num">{stats.avgScore || '—'}</div>
        <div className="stat-label">Avg CDL Score</div>
      </div>
    </div>
  );
}
