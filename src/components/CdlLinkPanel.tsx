import { useEffect, useState } from 'react';
import type { CrmCandidate } from '../lib/types';
import { searchCdlDrivers, type CdlDriverSearchHit } from '../lib/syntheticDriver';
import { scoreColor } from '../lib/stages';

interface Props {
  candidate: CrmCandidate;
  compact?: boolean;
  onLinked: () => void;
  onLinkDriver: (candidateId: string, driverId: string) => Promise<boolean>;
}

function flagShort(flag: string | null) {
  if (flag === 'green') return 'Safe';
  if (flag === 'yellow') return 'Verify';
  if (flag === 'red') return 'Risk';
  return '';
}

export function CdlLinkPanel({ candidate, compact, onLinked, onLinkDriver }: Props) {
  const needsLink = candidate.cdl_link_pending || (!candidate.cdl_driver_id && !candidate.cdl_score);
  const [query, setQuery] = useState(candidate.full_name);
  const [results, setResults] = useState<CdlDriverSearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [linking, setLinking] = useState<string | null>(null);

  useEffect(() => {
    if (!needsLink) return;
    const t = setTimeout(async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }
      setSearching(true);
      const hits = await searchCdlDrivers(query.trim());
      setResults(hits);
      setSearching(false);
    }, 350);
    return () => clearTimeout(t);
  }, [query, needsLink]);

  if (!needsLink && candidate.cdl_score != null) return null;

  const pick = async (driverId: string) => {
    setLinking(driverId);
    const ok = await onLinkDriver(candidate.id, driverId);
    setLinking(null);
    if (ok) onLinked();
  };

  return (
    <div className={`cdl-link-panel${compact ? ' compact' : ''}`}>
      <div className="cdl-link-head">
        <i className="ti ti-search" />
        <div>
          <strong>Link CDL Score profile</strong>
          <p>Search the CDL Score network by name — we won&apos;t auto-generate scores for imports.</p>
        </div>
      </div>
      <input
        type="text"
        className="assign-input"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search driver name on CDL Score…"
      />
      {searching && <p className="cdl-link-status">Searching…</p>}
      {!searching && query.trim().length >= 2 && results.length === 0 && (
        <p className="cdl-link-status">No match — try another spelling or open CDL Score to verify the name.</p>
      )}
      {results.length > 0 && (
        <ul className="cdl-link-results">
          {results.map(r => (
            <li key={r.id}>
              <button
                type="button"
                className="cdl-link-result-btn"
                disabled={linking === r.id}
                onClick={() => pick(r.id)}
              >
                <span className="cdl-link-result-name">{r.full_name}</span>
                {r.score != null && (
                  <span className="cdl-link-result-score" style={{ color: scoreColor(r.score) }}>
                    Score {r.score}
                  </span>
                )}
                {r.flag && <span className={`cdl-link-flag cdl-link-flag-${r.flag}`}>{flagShort(r.flag)}</span>}
                <span className="cdl-link-pull">{linking === r.id ? 'Linking…' : 'Pull into CRM →'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
