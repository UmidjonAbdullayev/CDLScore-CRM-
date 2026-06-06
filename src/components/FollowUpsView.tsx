import { useState } from 'react';
import type { CrmDriverListRow, CrmFollowUp, CrmTeamMember, CrmUser } from '../lib/types';
import { getStage, formatDate } from '../lib/stages';

interface Props {
  crmUser: CrmUser;
  followUps: CrmFollowUp[];
  pickerDrivers: CrmDriverListRow[];
  recruiters: CrmTeamMember[];
  onCreate: (data: {
    candidate_id: string;
    assignee_id: string;
    title: string;
    notes: string;
    follow_up_at: string;
  }) => Promise<boolean>;
  onComplete: (id: string) => Promise<boolean>;
  onSelectCandidate: (id: string) => void;
}

export function FollowUpsView({
  crmUser, followUps, pickerDrivers, recruiters, onCreate, onComplete, onSelectCandidate,
}: Props) {
  const isAdmin = crmUser.role === 'admin';
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'upcoming' | 'overdue' | 'completed' | 'all'>('upcoming');
  const [candidateId, setCandidateId] = useState('');
  const [assigneeId, setAssigneeId] = useState(isAdmin ? '' : crmUser.id);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [saving, setSaving] = useState(false);

  const now = Date.now();
  const sorted = [...followUps].sort((a, b) => new Date(a.follow_up_at).getTime() - new Date(b.follow_up_at).getTime());

  const filtered = sorted.filter(f => {
    if (filter === 'completed') return f.status === 'completed';
    if (filter === 'all') return true;
    if (f.status !== 'pending') return false;
    const due = new Date(f.follow_up_at).getTime();
    if (filter === 'overdue') return due < now;
    return due >= now;
  });

  const submit = async () => {
    if (!candidateId || !title.trim() || !date || !assigneeId) return;
    const follow_up_at = new Date(`${date}T${time}`).toISOString();
    setSaving(true);
    const ok = await onCreate({ candidate_id: candidateId, assignee_id: assigneeId, title: title.trim(), notes: notes.trim(), follow_up_at });
    setSaving(false);
    if (ok) {
      setShowForm(false);
      setTitle('');
      setNotes('');
      setCandidateId('');
    }
  };

  const assigneeOptions = isAdmin
    ? [{ id: crmUser.id, full_name: `${crmUser.full_name} (me)` }, ...recruiters]
    : [{ id: crmUser.id, full_name: 'Me' }];

  return (
    <div className="followups-page">
      <div className="followups-hero">
        <div>
          <h2>Follow-ups</h2>
          <p>Schedule calls and check-ins on your drivers — sorted by due date.</p>
        </div>
        <button type="button" className="btn btn-gold" onClick={() => setShowForm(v => !v)}>
          <i className="ti ti-calendar-plus" /> Schedule follow-up
        </button>
      </div>

      {showForm && (
        <div className="tasks-form-card">
          <select className="assign-input" value={candidateId} onChange={e => setCandidateId(e.target.value)}>
            <option value="">Driver *</option>
            {pickerDrivers.map(c => (
              <option key={c.id} value={c.id}>{c.full_name}</option>
            ))}
          </select>
          {isAdmin && (
            <select className="assign-input" value={assigneeId} onChange={e => setAssigneeId(e.target.value)}>
              <option value="">Recruiter *</option>
              {assigneeOptions.map(r => (
                <option key={r.id} value={r.id}>{r.full_name}</option>
              ))}
            </select>
          )}
          <input className="assign-input" placeholder="Title (e.g. Call about MVR) *" value={title} onChange={e => setTitle(e.target.value)} />
          <textarea className="assign-textarea" placeholder="Notes" rows={2} value={notes} onChange={e => setNotes(e.target.value)} />
          <div className="tasks-form-row">
            <input type="date" className="assign-input" value={date} onChange={e => setDate(e.target.value)} />
            <input type="time" className="assign-input" value={time} onChange={e => setTime(e.target.value)} />
          </div>
          <button type="button" className="btn btn-gold" disabled={saving || !candidateId || !title.trim() || !date || !assigneeId} onClick={submit}>
            {saving ? 'Saving…' : 'Save follow-up'}
          </button>
        </div>
      )}

      <div className="assignments-tabs">
        {(['upcoming', 'overdue', 'completed', 'all'] as const).map(t => (
          <button key={t} type="button" className={`assign-tab${filter === t ? ' active' : ''}`} onClick={() => setFilter(t)}>
            {t === 'upcoming' ? 'Upcoming' : t === 'overdue' ? 'Overdue' : t === 'completed' ? 'Done' : 'All'}
          </button>
        ))}
      </div>

      <div className="followups-list">
        {filtered.length === 0 ? (
          <div className="empty-state">No follow-ups in this view.</div>
        ) : filtered.map(f => {
          const overdue = f.status === 'pending' && new Date(f.follow_up_at).getTime() < now;
          const st = f.candidate ? getStage(f.candidate.stage) : null;
          return (
            <article key={f.id} className={`followup-card${overdue ? ' overdue' : ''}${f.status === 'completed' ? ' done' : ''}`}>
              <div className="followup-time">
                <div className="followup-date">{formatDate(f.follow_up_at)}</div>
                <div className="followup-clock">{new Date(f.follow_up_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div>
              </div>
              <div className="followup-main">
                <button type="button" className="followup-driver" onClick={() => onSelectCandidate(f.candidate_id)}>
                  {f.candidate?.full_name ?? 'Driver'}
                </button>
                <div className="followup-title">{f.title}</div>
                {f.notes && <div className="followup-notes">{f.notes}</div>}
                <div className="followup-meta">
                  {st && <span>{st.label}</span>}
                  {isAdmin && f.assignee && <span> · {f.assignee.full_name}</span>}
                </div>
              </div>
              {f.status === 'pending' && f.assignee_id === crmUser.id && (
                <button type="button" className="btn btn-ghost" onClick={() => onComplete(f.id)}>Done</button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
