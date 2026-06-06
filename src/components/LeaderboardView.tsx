import type { CrmLeaderboardRow } from '../lib/types';

interface Props {
  rows: CrmLeaderboardRow[];
  loading?: boolean;
}

export function LeaderboardView({ rows, loading }: Props) {
  if (loading) {
    return <div className="login-page"><div className="spinner" /></div>;
  }

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-hero">
        <i className="ti ti-trophy" />
        <div>
          <h2>Recruit Leaderboard</h2>
          <p>Hires, assignments, and pipeline stages for each recruiter (assigned drivers only).</p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="empty-state">No recruiter data yet — assign leads to your team first.</div>
      ) : (
        <div className="leaderboard-scroll">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Recruiter</th>
                <th>Hired</th>
                <th>Assigned</th>
                <th>Open</th>
                <th>Done</th>
                <th>Lead</th>
                <th>App</th>
                <th>Screen</th>
                <th>Drug</th>
                <th>Orient</th>
                <th>Pre-hire</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.recruiter_id} className={i === 0 ? 'leader-top' : ''}>
                  <td>
                    <span className="leader-rank">{i + 1}</span>
                    {r.recruiter_name}
                  </td>
                  <td className="leader-hired">{Number(r.hired)}</td>
                  <td>{Number(r.assigned_total)}</td>
                  <td>{Number(r.assigned_open)}</td>
                  <td>{Number(r.assigned_done)}</td>
                  <td>{Number(r.lead)}</td>
                  <td>{Number(r.application)}</td>
                  <td>{Number(r.screening)}</td>
                  <td>{Number(r.drug)}</td>
                  <td>{Number(r.orientation)}</td>
                  <td>{Number(r.pre_hire)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
