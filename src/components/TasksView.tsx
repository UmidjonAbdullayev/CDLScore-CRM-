import { useState } from 'react';
import type { CrmDriverListRow, CrmTask, CrmTeamMember, CrmUser } from '../lib/types';
import { relativeTime } from '../lib/stages';

interface Props {
  crmUser: CrmUser;
  tasks: CrmTask[];
  recruiters: CrmTeamMember[];
  pickerDrivers: CrmDriverListRow[];
  onCreate: (data: {
    title: string;
    description: string;
    assignee_id: string;
    candidate_id: string | null;
    priority: 'low' | 'normal' | 'high';
    due_at: string | null;
  }) => Promise<boolean>;
  onComplete: (taskId: string) => Promise<boolean>;
  onSelectCandidate: (id: string) => void;
}

function dueLabel(due: string | null) {
  if (!due) return 'No deadline';
  const d = new Date(due);
  const now = new Date();
  const overdue = d < now;
  return (
    <span className={overdue ? 'task-due overdue' : 'task-due'}>
      {overdue ? 'Overdue · ' : 'Due · '}
      {d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
    </span>
  );
}

export function TasksView({
  crmUser, tasks, recruiters, pickerDrivers, onCreate, onComplete, onSelectCandidate,
}: Props) {
  const isAdmin = crmUser.role === 'admin';
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState(isAdmin ? '' : crmUser.id);
  const [candidateId, setCandidateId] = useState('');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high'>('normal');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<'open' | 'completed' | 'all'>('open');

  const teamOptions = isAdmin
    ? [{ id: crmUser.id, full_name: `${crmUser.full_name} (me)` }, ...recruiters]
    : [{ id: crmUser.id, full_name: 'Me' }];

  const filtered = tasks.filter(t =>
    filter === 'all' ? true : t.status === filter,
  );

  const openCount = tasks.filter(t => t.status === 'open').length;

  const submit = async () => {
    if (!title.trim() || !assigneeId) return;
    let due_at: string | null = null;
    if (dueDate) {
      due_at = new Date(`${dueDate}T${dueTime || '17:00'}`).toISOString();
    }
    setSaving(true);
    const ok = await onCreate({
      title: title.trim(),
      description: description.trim(),
      assignee_id: assigneeId,
      candidate_id: candidateId || null,
      priority,
      due_at,
    });
    setSaving(false);
    if (ok) {
      setTitle('');
      setDescription('');
      setCandidateId('');
      setDueDate('');
      setDueTime('');
      setShowForm(false);
    }
  };

  return (
    <div className="tasks-page">
      <div className="tasks-hero">
        <div>
          <h2 className="tasks-hero-title">Recruiting Tasks</h2>
          <p className="tasks-hero-sub">
            {isAdmin
              ? 'Create tasks with deadlines — assign to your team or yourself.'
              : 'Your task list with deadlines — create tasks for your own recruiting work.'}
          </p>
        </div>
        <div className="tasks-hero-stat">
          <span className="tasks-hero-num">{openCount}</span>
          <span className="tasks-hero-label">Open</span>
        </div>
        <button type="button" className="btn btn-gold" onClick={() => setShowForm(v => !v)}>
          <i className="ti ti-plus" /> New task
        </button>
      </div>

      {showForm && (
        <div className="tasks-form-card">
          <input
            className="assign-input"
            placeholder="Task title *"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <textarea
            className="assign-textarea"
            placeholder="Details (optional)"
            rows={2}
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
          <div className="tasks-form-row">
            {isAdmin && (
              <select className="assign-input" value={assigneeId} onChange={e => setAssigneeId(e.target.value)}>
                <option value="">Assign to…</option>
                {teamOptions.map(m => (
                  <option key={m.id} value={m.id}>{m.full_name}</option>
                ))}
              </select>
            )}
            <select className="assign-input" value={candidateId} onChange={e => setCandidateId(e.target.value)}>
              <option value="">Link driver (optional)</option>
              {pickerDrivers.map(c => (
                <option key={c.id} value={c.id}>{c.full_name}</option>
              ))}
            </select>
            <select className="assign-input" value={priority} onChange={e => setPriority(e.target.value as typeof priority)}>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="tasks-form-row">
            <input type="date" className="assign-input" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            <input type="time" className="assign-input" value={dueTime} onChange={e => setDueTime(e.target.value)} />
          </div>
          <button type="button" className="btn btn-gold" disabled={saving || !title.trim() || !assigneeId} onClick={submit}>
            {saving ? 'Saving…' : 'Create task'}
          </button>
        </div>
      )}

      <div className="assignments-tabs">
        {(['open', 'completed', 'all'] as const).map(t => (
          <button
            key={t}
            type="button"
            className={`assign-tab${filter === t ? ' active' : ''}`}
            onClick={() => setFilter(t)}
          >
            {t === 'open' ? 'Open' : t === 'completed' ? 'Done' : 'All'}
            <span className="assign-tab-count">
              {t === 'all' ? tasks.length : tasks.filter(x => x.status === t).length}
            </span>
          </button>
        ))}
      </div>

      <div className="crm-task-list">
        {filtered.length === 0 ? (
          <div className="empty-state">No tasks here — create one above.</div>
        ) : filtered.map(t => (
          <article key={t.id} className={`crm-task-card priority-${t.priority}${t.status === 'completed' ? ' done' : ''}`}>
            <div className="crm-task-main">
              <div className="crm-task-title-row">
                <h3 className="crm-task-title">{t.title}</h3>
                <span className={`crm-task-priority priority-${t.priority}`}>{t.priority}</span>
              </div>
              {t.description && <p className="crm-task-desc">{t.description}</p>}
              <div className="crm-task-meta">
                {dueLabel(t.due_at)}
                {isAdmin && t.assignee && <span> · {t.assignee.full_name}</span>}
                {t.candidate && (
                  <button type="button" className="crm-task-driver-link" onClick={() => onSelectCandidate(t.candidate_id!)}>
                    · {t.candidate.full_name}
                  </button>
                )}
                <span> · {relativeTime(t.created_at)}</span>
              </div>
            </div>
            {t.status === 'open' && t.assignee_id === crmUser.id && (
              <button type="button" className="btn btn-ghost crm-task-done-btn" onClick={() => onComplete(t.id)}>
                <i className="ti ti-check" /> Done
              </button>
            )}
            {t.status === 'completed' && (
              <span className="crm-task-done-label"><i className="ti ti-check" /> Completed</span>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
