import { useState } from 'react';
import type { CrmCandidate, CrmCandidateAttachment, CrmFollowUp, CrmNote, CrmTimelineEvent, CrmTeamMember, CrmUser, Flag } from '../lib/types';
import { DriverAttachments } from './DriverAttachments';
import { DriverFollowUps } from './DriverFollowUps';
import { STAGES, getStage, initials, scoreColor, formatDate, relativeTime } from '../lib/stages';
import { CdlLinkPanel } from './CdlLinkPanel';
import { DriverContactEditor, type DriverContactPatch } from './DriverContactEditor';

interface Props {
  candidate: CrmCandidate | null;
  loading?: boolean;
  notes: CrmNote[];
  timeline: CrmTimelineEvent[];
  isAdmin?: boolean;
  recruiters?: CrmTeamMember[];
  onClose: () => void;
  onStageChange: (stage: string) => void;
  onAddNote: (content: string) => void;
  onDeleteNote: (id: string) => void;
  onOpenCdlScore: () => void;
  onAssignLead?: (candidateId: string, assigneeId: string, instructions: string) => Promise<boolean>;
  onLinkCdlDriver?: (candidateId: string, driverId: string) => Promise<boolean>;
  onCdlLinked?: () => void;
  attachments?: CrmCandidateAttachment[];
  companyId?: string;
  uploadedById?: string;
  crmUser?: CrmUser;
  followUps?: CrmFollowUp[];
  onRefreshAttachments?: () => void | Promise<void>;
  onCreateFollowUp?: (data: { title: string; notes: string; follow_up_at: string }) => Promise<boolean>;
  onCompleteFollowUp?: (id: string) => Promise<boolean>;
  onUploadError?: (message: string) => void;
  onSaveContact?: (patch: DriverContactPatch) => Promise<boolean>;
}

function flagLabel(flag: Flag | null | undefined) {
  if (flag === 'green') return '🟢 Safe Hire';
  if (flag === 'yellow') return '🟡 Verify First';
  if (flag === 'red') return '🔴 Do Not Hire';
  return 'Not linked';
}

export function DriverDrawer({
  candidate, loading = false, notes, timeline, isAdmin, recruiters = [], attachments = [], companyId, uploadedById,
  crmUser, followUps = [], onClose, onStageChange, onAddNote, onDeleteNote, onOpenCdlScore, onAssignLead, onLinkCdlDriver,
  onCdlLinked, onRefreshAttachments, onCreateFollowUp, onCompleteFollowUp, onUploadError, onSaveContact,
}: Props) {
  const [noteInput, setNoteInput] = useState('');
  const [assignRecruiterId, setAssignRecruiterId] = useState('');
  const [assignInstructions, setAssignInstructions] = useState('');
  const [assigning, setAssigning] = useState(false);

  if (loading || !candidate) {
    return (
      <>
        <div className="drawer-overlay open" onClick={onClose} />
        <div className="drawer open">
          <div className="drawer-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 280 }}>
            <div className="spinner" />
          </div>
        </div>
      </>
    );
  }

  const st = getStage(candidate.stage);
  const color = candidate.avatar_color ?? '#3b82f6';
  const linkPending = !!candidate.cdl_link_pending;
  const syncing = !candidate.cdl_driver_id && !linkPending && candidate.cdl_score == null;
  const sc = candidate.cdl_score ?? 0;
  const scCol = candidate.cdl_score != null ? scoreColor(sc) : 'var(--text3)';

  const saveNote = () => {
    const val = noteInput.trim();
    if (!val) return;
    onAddNote(val);
    setNoteInput('');
  };

  return (
    <>
      <div className="drawer-overlay open" onClick={onClose} />
      <div className="drawer open">
        <div className="drawer-top">
          <div className="drawer-av" style={{ background: `${color}22`, color }}>{initials(candidate.full_name)}</div>
          <div style={{ flex: 1 }}>
            <div className="drawer-name">{candidate.full_name}</div>
            <div className="drawer-meta">{candidate.cdl_class} · {candidate.years_experience ?? 0} yrs · {candidate.state ?? '—'} · {candidate.dot_number ? `DOT# ${candidate.dot_number}` : 'No DOT#'}</div>
            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="status-badge" style={{ background: `${st.color}18`, color: st.color, fontSize: 11 }}>
                <span className="badge-dot" style={{ background: st.color }} />{st.label}
              </span>
              {candidate.endorsements && (
                <span className="status-badge" style={{ background: 'rgba(59,130,246,.1)', color: '#3b82f6', fontSize: 11 }}>{candidate.endorsements}</span>
              )}
            </div>
          </div>
          <div className="drawer-close" onClick={onClose}><i className="ti ti-x" /></div>
        </div>

        <div className="drawer-body">
          <div className="d-section">
            {onSaveContact ? (
              <DriverContactEditor candidate={candidate} onSave={onSaveContact} />
            ) : (
              <>
                <div className="d-section-title">Contact & Details</div>
                <div className="d-grid">
                  <div className="d-field"><div className="d-field-label">Phone</div><div className="d-field-val">{candidate.phone ?? '—'}</div></div>
                  <div className="d-field"><div className="d-field-label">Email</div><div className="d-field-val" style={{ fontSize: 12 }}>{candidate.email ?? '—'}</div></div>
                  <div className="d-field"><div className="d-field-label">Added</div><div className="d-field-val">{formatDate(candidate.created_at)}</div></div>
                  <div className="d-field"><div className="d-field-label">Source</div><div className="d-field-val">{candidate.source ?? '—'}</div></div>
                </div>
              </>
            )}
          </div>

          <div className="d-section">
            <div className="d-section-title">Current Stage</div>
            <div className="stage-select">
              {STAGES.map(s => (
                <button
                  key={s.key}
                  type="button"
                  className={`stage-opt${s.key === candidate.stage ? ' active-stage' : ''}`}
                  onClick={() => onStageChange(s.key)}
                >
                  <i className={`ti ${s.icon}`} style={{ color: s.color, fontSize: 14 }} />
                  <span style={{ fontSize: 11 }}>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="d-section">
            <div className="d-section-title">Hiring Timeline</div>
            {timeline.length === 0 ? (
              <p className="attach-empty">Change stage to add timeline milestones.</p>
            ) : (
              <div className="timeline">
                {timeline.map((t, ti) => (
                  <div key={t.id} className="tl-item">
                    <div className="tl-left">
                      <div className="tl-dot" style={{
                        background: t.is_done ? `${t.color ?? '#8fa3c0'}22` : 'rgba(30,52,85,.8)',
                        color: t.is_done ? (t.color ?? '#8fa3c0') : '#5a7499',
                        border: `1.5px solid ${t.is_done ? (t.color ?? '#8fa3c0') : '#1e3455'}`,
                      }}>
                        <i className={`ti ${t.is_done ? 'ti-check' : 'ti-clock'}`} style={{ fontSize: 11 }} />
                      </div>
                      {ti < timeline.length - 1 && <div className="tl-line" />}
                    </div>
                    <div className="tl-right">
                      <div className={`tl-label${t.is_done ? ' tl-label-done' : ' tl-label-pending'}`}>{t.label}</div>
                      <div className="tl-date">{t.event_date ?? ''}</div>
                      {t.note && <div className="tl-note">{t.note}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="d-section">
            <div className="d-section-title">Notes <span style={{ color: 'var(--text3)', fontSize: 11 }}>({notes.length})</span></div>
            {notes.map(n => (
              <div key={n.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', marginBottom: 8 }}>
                <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{n.content}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ fontSize: 10, color: 'var(--text3)' }}><i className="ti ti-user" style={{ fontSize: 11 }} /> {n.author_name} · {relativeTime(n.created_at)}</span>
                  <span style={{ fontSize: 11, color: 'var(--red)', cursor: 'pointer' }} onClick={() => onDeleteNote(n.id)}><i className="ti ti-trash" /></span>
                </div>
              </div>
            ))}
            <div className="note-box">
              <textarea value={noteInput} onChange={e => setNoteInput(e.target.value)} placeholder="Add a note about this driver…" />
              <div className="note-actions">
                <button type="button" className="btn btn-gold" style={{ fontSize: 12, height: 28, padding: '0 12px' }} onClick={saveNote}>
                  <i className="ti ti-send" /> Save Note
                </button>
              </div>
            </div>
          </div>

          {linkPending && onLinkCdlDriver && (
            <div className="d-section">
              <CdlLinkPanel
                candidate={candidate}
                onLinkDriver={onLinkCdlDriver}
                onLinked={() => onCdlLinked?.()}
              />
            </div>
          )}

          <div className="d-section">
            <div className="d-section-title">CDL Score Integration</div>
            <div style={{ background: 'var(--card)', border: '1px solid rgba(245,166,35,.25)', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 3 }}>View Full Driver Score</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>See commitment score, drug test history, carrier reviews & DOT violations on CDL Score</div>
              </div>
              <button type="button" className="btn btn-gold" style={{ flexShrink: 0, fontSize: 12 }} onClick={onOpenCdlScore}>
                <i className="ti ti-external-link" /> Open CDL Score
              </button>
            </div>
            <div style={{ marginTop: 10, display: 'flex', gap: 10 }}>
              <div style={{ flex: 1, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 700, fontFamily: 'Syne,sans-serif', color: scCol }}>
                  {syncing ? '…' : (candidate.cdl_score ?? '—')}
                </div>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.8px', color: 'var(--text3)', marginTop: 2 }}>
                  {syncing ? 'Loading score' : 'Commitment Score'}
                </div>
              </div>
              <div style={{ flex: 1, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: scCol, marginBottom: 2 }}>
                  {syncing ? 'Loading…' : flagLabel(candidate.cdl_flag)}
                </div>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.8px', color: 'var(--text3)' }}>Hire Flag</div>
              </div>
              <div style={{ flex: 1, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2, color: candidate.drug_status === 'Passed' ? '#22c55e' : candidate.drug_status === 'Ongoing' ? '#f59e0b' : 'var(--text3)' }}>{candidate.drug_status}</div>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.8px', color: 'var(--text3)' }}>Drug Test</div>
              </div>
            </div>
          </div>

          {crmUser && onCreateFollowUp && onCompleteFollowUp && (
            <DriverFollowUps
              crmUser={crmUser}
              followUps={followUps}
              onCreate={onCreateFollowUp}
              onComplete={onCompleteFollowUp}
            />
          )}

          {companyId && uploadedById && onRefreshAttachments && (
            <DriverAttachments
              candidateId={candidate.id}
              companyId={companyId}
              uploadedById={uploadedById}
              attachments={attachments}
              onRefresh={onRefreshAttachments}
              onError={onUploadError}
            />
          )}

          {isAdmin && onAssignLead && recruiters.length > 0 && (
            <div className="d-section assign-drawer-section">
              <div className="d-section-title" style={{ color: '#a855f7' }}>
                <i className="ti ti-clipboard-check" style={{ marginRight: 6 }} />
                Assign to recruiter
              </div>
              <select
                value={assignRecruiterId}
                onChange={e => setAssignRecruiterId(e.target.value)}
                className="assign-input"
                style={{ width: '100%', marginBottom: 8 }}
              >
                <option value="">Select recruiter…</option>
                {recruiters.map(r => (
                  <option key={r.id} value={r.id}>{r.full_name}</option>
                ))}
              </select>
              <textarea
                value={assignInstructions}
                onChange={e => setAssignInstructions(e.target.value)}
                placeholder="What should they do?"
                className="assign-textarea"
                rows={2}
                style={{ marginBottom: 8 }}
              />
              <button
                type="button"
                className="btn btn-assign"
                style={{ width: '100%' }}
                disabled={assigning || !assignRecruiterId}
                onClick={async () => {
                  setAssigning(true);
                  await onAssignLead(candidate.id, assignRecruiterId, assignInstructions.trim());
                  setAssigning(false);
                  setAssignRecruiterId('');
                  setAssignInstructions('');
                }}
              >
                {assigning ? 'Assigning…' : 'Assign lead'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
