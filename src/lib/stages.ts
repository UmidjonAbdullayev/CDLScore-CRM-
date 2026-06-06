import type { CrmStageKey } from './types';

export interface StageDef {
  key: CrmStageKey;
  label: string;
  color: string;
  icon: string;
}

export const STAGES: StageDef[] = [
  { key: 'lead', label: 'Lead', color: '#8fa3c0', icon: 'ti-user' },
  { key: 'application', label: 'Application', color: '#3b82f6', icon: 'ti-file-text' },
  { key: 'mvr', label: 'MVR Requested', color: '#6366f1', icon: 'ti-id' },
  { key: 'background', label: 'Background Check', color: '#8b5cf6', icon: 'ti-shield-check' },
  { key: 'drug_ordered', label: 'Drug Test Ordered', color: '#a855f7', icon: 'ti-flask' },
  { key: 'drug_ongoing', label: 'Drug Test Ongoing', color: '#d946ef', icon: 'ti-loader' },
  { key: 'drug_passed', label: 'Drug Test Passed', color: '#14b8a6', icon: 'ti-circle-check' },
  { key: 'drug_failed', label: 'Drug Test Failed', color: '#ef4444', icon: 'ti-x' },
  { key: 'flight_booked', label: 'Flight Ticket Bought', color: '#f59e0b', icon: 'ti-plane' },
  { key: 'orientation', label: 'Orientation', color: '#f97316', icon: 'ti-school' },
  { key: 'orientation_pass', label: 'Orientation Passed', color: '#22c55e', icon: 'ti-award' },
  { key: 'road_test', label: 'Road Test', color: '#06b6d4', icon: 'ti-truck' },
  { key: 'road_pass', label: 'Road Test Passed', color: '#0ea5e9', icon: 'ti-steering-wheel' },
  { key: 'docs_pending', label: 'Docs Pending', color: '#64748b', icon: 'ti-file-time' },
  { key: 'pre_hire', label: 'Pre-hire Review', color: '#20b2aa', icon: 'ti-eye' },
  { key: 'hired', label: 'Hired ✓', color: '#22c55e', icon: 'ti-star' },
  { key: 'inactive', label: 'Inactive', color: '#6b7280', icon: 'ti-pause' },
  { key: 'disqualified', label: 'Disqualified', color: '#ef4444', icon: 'ti-ban' },
];

export function getStage(key: CrmStageKey): StageDef {
  return STAGES.find(s => s.key === key) ?? STAGES[0];
}

export const PIPELINE_GROUPS: { label: string; color: string; stages: CrmStageKey[] }[] = [
  { label: 'Lead', color: '#8fa3c0', stages: ['lead'] },
  { label: 'Application', color: '#3b82f6', stages: ['application', 'mvr', 'background'] },
  { label: 'Drug Test', color: '#a855f7', stages: ['drug_ordered', 'drug_ongoing', 'drug_passed', 'drug_failed'] },
  { label: 'Orientation', color: '#f97316', stages: ['flight_booked', 'orientation', 'orientation_pass'] },
  { label: 'Pre-hire', color: '#20b2aa', stages: ['road_test', 'road_pass', 'docs_pending', 'pre_hire'] },
  { label: 'Hired', color: '#22c55e', stages: ['hired'] },
];

export const AVATAR_COLORS = ['#22c55e', '#a855f7', '#f97316', '#3b82f6', '#14b8a6', '#f59e0b', '#6366f1', '#06b6d4'];

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase();
}

export function scoreColor(score: number) {
  if (score >= 85) return '#22c55e';
  if (score >= 65) return '#f59e0b';
  return '#ef4444';
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins || 1}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}
