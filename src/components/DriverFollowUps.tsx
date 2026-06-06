import { useState } from 'react';
import type { CrmFollowUp, CrmUser } from '../lib/types';
import { formatDate } from '../lib/stages';

interface Props {
  crmUser: CrmUser;
  followUps: CrmFollowUp[];
  onCreate: (data: {
    title: string;
    notes: string;
    follow_up_at: string;
  }) => Promise<boolean>;
  onComplete: (id: string) => Promise<boolean>;
  emphasis?: boolean;
}

export function DriverFollowUps({ crmUser, followUps, onCreate, onComplete, emphasis }: Props) {
  const [expanded, setExpanded] = useState(!emphasis);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [saving, setSaving] = useState(false);

  const pending = followUps.filter(f => f.status === 'pending');
  const done = followUps.filter(f => f.status === 'completed');
  const now = Date.now();

  const submit = async () => {
    if (!title.trim() || !date) return;
    setSaving(true);
    const ok = await onCreate({
      title: title.trim(),
      notes: notes.trim(),
      follow_up_at: new Date(`${date}T${time}`).toISOString(),
    });
    setSaving(false);
    if (ok) {
      setShowForm(false);
      setTitle('');
      setNotes('');
      setDate('');
      setTime('10:00');
      setExpanded(true);
    }
  };

  const wrapClass = emphasis ? 'followups-block emphasis compact' : 'followups-block';

  if (emphasis && !expanded) {
    return (
      <div className={wrapClass}>
        <button type="button" className="followups-collapsed-toggle" onClick={() => setExpanded(true)}>
          <i className="ti ti-calendar-event" />
          <span>Follow-ups ({pending.length} open)</span>
          <i className="ti ti-chevron-down" />
        </button>
      </div>
    );
  }

  return (
    <div className={wrapClass}>
      {emphasis && (
        <button type="button" className="followups-collapsed-toggle open" onClick={() => { setExpanded(false); setShowForm(false); }}>
          <i className="ti ti-calendar-event" />
          <span>Follow-ups ({pending.length} open)</span>
          <i className="ti ti-chevron-up" />
        </button>
      )}

      {!emphasis && (
        <div className="d-section-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Follow-ups <span style={{ color: 'var(--text3)', fontSize: 11 }}>({followUps.length})</span></span>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 11, height: 28 }} onClick={() => setShowForm(v => !v)}>
            <i className="ti ti-calendar-plus" /> {showForm ? 'Cancel' : 'Schedule'}
          </button>
        </div>
      )}

      {emphasis && (
        <button type="button" className="btn btn-ghost followups-schedule-btn-sm" onClick={() => setShowForm(v => !v)}>
          <i className="ti ti-calendar-plus" /> {showForm ? 'Cancel' : 'New follow-up'}
        </button>
      )}

      {showForm && (
        <div className="drawer-followup-form followup-form-enhanced compact-form">
          <input className="assign-input" placeholder="Title *" value={title} onChange={e => setTitle(e.target.value)} />
          <textarea className="assign-textarea" placeholder="Notes" rows={2} value={notes} onChange={e => setNotes(e.target.value)} />
          <div className="tasks-form-row">
            <input type="date" className="assign-input" value={date} onChange={e => setDate(e.target.value)} />
            <input type="time" className="assign-input" value={time} onChange={e => setTime(e.target.value)} />
          </div>
          <button type="button" className="btn btn-gold" style={{ width: '100%', fontSize: 12, height: 30 }} disabled={saving || !title.trim() || !date} onClick={submit}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      )}

      {pending.length === 0 && done.length === 0 && !showForm && (
        <p className="attach-empty">No follow-ups yet.</p>
      )}

      <div className="followup-cards-stack compact-stack">
        {pending.map(f => {
          const overdue = new Date(f.follow_up_at).getTime() < now;
          return (
            <div key={f.id} className={`followup-card-enhanced small${overdue ? ' overdue' : ''}`}>
              <div className="followup-card-enhanced-body">
                <strong>{f.title}</strong>
                <span className="followup-card-date">{formatDate(f.follow_up_at)}{overdue ? ' · Overdue' : ''}</span>
                {f.notes && <p>{f.notes}</p>}
                {f.assignee_id === crmUser.id && (
                  <button type="button" className="btn btn-ghost" style={{ fontSize: 10, height: 24, marginTop: 4 }} onClick={() => onComplete(f.id)}>
                    <i className="ti ti-check" /> Done
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {done.length > 0 && emphasis && (
        <div className="followups-done-section compact-done">
          {done.slice(0, 2).map(f => (
            <div key={f.id} className="followup-card-enhanced small done">
              <strong>{f.title}</strong>
              <span className="drawer-followup-due">{formatDate(f.follow_up_at)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
