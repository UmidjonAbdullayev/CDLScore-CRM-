import type { CrmAssignment, CrmFollowUp, CrmTask } from './types';

export type NotificationKind = 'task' | 'assignment' | 'follow_up';

export interface CrmNotificationItem {
  key: string;
  kind: NotificationKind;
  title: string;
  body: string;
  due_at: string | null;
  urgent: boolean;
  ref_id: string;
  candidate_id?: string | null;
}

const HOURS_48 = 48 * 60 * 60 * 1000;

export function buildNotifications(
  tasks: CrmTask[],
  assignments: CrmAssignment[],
  followUps: CrmFollowUp[],
  crmUserId: string,
  dismissed: Set<string>,
): CrmNotificationItem[] {
  const now = Date.now();
  const items: CrmNotificationItem[] = [];

  for (const t of tasks) {
    if (t.status !== 'open' || t.assignee_id !== crmUserId) continue;
    const key = `task:${t.id}`;
    if (dismissed.has(key)) continue;
    const due = t.due_at ? new Date(t.due_at).getTime() : null;
    const overdue = due != null && due < now;
    const soon = due != null && due - now < HOURS_48;
    if (!due || overdue || soon) {
      items.push({
        key,
        kind: 'task',
        title: overdue ? 'Task overdue' : 'Task due soon',
        body: t.title,
        due_at: t.due_at,
        urgent: overdue || t.priority === 'high',
        ref_id: t.id,
        candidate_id: t.candidate_id,
      });
    }
  }

  for (const a of assignments) {
    if (a.status !== 'pending' || a.assignee_id !== crmUserId) continue;
    const key = `assignment:${a.id}`;
    if (dismissed.has(key)) continue;
    const name = a.candidate ? `${a.candidate.first_name} ${a.candidate.last_name}` : 'Lead';
    items.push({
      key,
      kind: 'assignment',
      title: 'Assignment to complete',
      body: a.instructions ? `${name} — ${a.instructions}` : name,
      due_at: null,
      urgent: false,
      ref_id: a.id,
      candidate_id: a.candidate_id,
    });
  }

  for (const f of followUps) {
    if (f.status !== 'pending' || f.assignee_id !== crmUserId) continue;
    const key = `follow_up:${f.id}`;
    if (dismissed.has(key)) continue;
    const due = new Date(f.follow_up_at).getTime();
    const overdue = due < now;
    const soon = due - now < HOURS_48;
    if (overdue || soon) {
      const name = f.candidate?.full_name ?? 'Driver';
      items.push({
        key,
        kind: 'follow_up',
        title: overdue ? 'Follow-up overdue' : 'Follow-up coming up',
        body: `${name}: ${f.title}`,
        due_at: f.follow_up_at,
        urgent: overdue,
        ref_id: f.id,
        candidate_id: f.candidate_id,
      });
    }
  }

  return items.sort((a, b) => {
    const ta = a.due_at ? new Date(a.due_at).getTime() : Infinity;
    const tb = b.due_at ? new Date(b.due_at).getTime() : Infinity;
    return ta - tb;
  });
}
