import { useState } from 'react';
import type {
  CrmCandidate, CrmCandidateAttachment, CrmFollowUp, CrmNote, CrmTimelineEvent, CrmUser,
} from '../lib/types';
import { DriverContactEditor, type DriverContactPatch } from './DriverContactEditor';
import { DriverFollowUps } from './DriverFollowUps';
import { DriverAttachments } from './DriverAttachments';
import { CdlLinkPanel } from './CdlLinkPanel';
import { STAGES, getStage, initials, scoreColor, relativeTime } from '../lib/stages';

interface Props {
  candidate: CrmCandidate | null;
  loading: boolean;
  notes: CrmNote[];
  timeline: CrmTimelineEvent[];
  followUps: CrmFollowUp[];
  attachments: CrmCandidateAttachment[];
  crmUser: CrmUser;
  companyId: string;
  driverIds: string[];
  currentIndex: number;
  onBack: () => void;
  onNavigate: (index: number) => void;
  onStageChange: (stage: string) => void;
  onAddNote: (content: string) => void;
  onDeleteNote: (id: string) => void;
  onSaveContact: (patch: DriverContactPatch) => Promise<boolean>;
  onOpenCdlScore: () => void;
  onLinkCdlDriver?: (candidateId: string, driverId: string) => Promise<boolean>;
  onCdlLinked?: () => void;
  onCreateFollowUp: (data: { title: string; notes: string; follow_up_at: string }) => Promise<boolean>;
  onCompleteFollowUp: (id: string) => Promise<boolean>;
  onRefreshAttachments: () => void | Promise<void>;
  onUploadError?: (message: string) => void;
}

export function RecruiterDriverPage({
  candidate, loading, notes, timeline, followUps, attachments, crmUser, companyId,
  driverIds, currentIndex, onBack, onNavigate, onStageChange, onAddNote, onDeleteNote,
  onSaveContact, onOpenCdlScore, onLinkCdlDriver, onCdlLinked, onCreateFollowUp,
  onCompleteFollowUp, onRefreshAttachments, onUploadError,
}: Props) {
  const [noteInput, setNoteInput] = useState('');

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < driverIds.length - 1;

  if (loading || !candidate) {
    return (
      <div className="recruiter-driver-page">
        <div className="recruiter-driver-toolbar">
          <button type="button" className="btn btn-ghost" onClick={onBack}><i className="ti ti-arrow-left" /> Back to list</button>
        </div>
        <div className="recruiter-driver-loading"><div className="spinner" /></div>
      </div>
    );
  }

  const st = getStage(candidate.stage);
  const color = candidate.avatar_color ?? '#3b82f6';
  const linkPending = !!candidate.cdl_link_pending;
  const sc = candidate.cdl_score ?? 0;
  const scCol = candidate.cdl_score != null ? scoreColor(sc) : 'var(--text3)';
  const saveNote = () => {
    const val = noteInput.trim();
    if (!val) return;
    onAddNote(val);
    setNoteInput('');
  };

  return (
    <div className="recruiter-driver-page">
      <div className="recruiter-driver-toolbar">
        <button type="button" className="btn btn-ghost recruiter-back-btn" onClick={onBack}>
          <i className="ti ti-arrow-left" /> Back to assignments
        </button>
        <div className="recruiter-driver-nav">
          <button type="button" className="btn btn-ghost" disabled={!hasPrev} onClick={() => onNavigate(currentIndex - 1)}>
            <i className="ti ti-chevron-left" /> Previous
          </button>
          <span className="recruiter-driver-pos">{currentIndex + 1} / {driverIds.length}</span>
          <button type="button" className="btn btn-ghost" disabled={!hasNext} onClick={() => onNavigate(currentIndex + 1)}>
            Next <i className="ti ti-chevron-right" />
          </button>
        </div>
      </div>

      <header className="recruiter-driver-header">
        <div className="recruiter-driver-av" style={{ background: `${color}22`, color }}>{initials(candidate.full_name)}</div>
        <div>
          <h1 className="recruiter-driver-name">{candidate.full_name}</h1>
          <p className="recruiter-driver-meta">
            {candidate.cdl_class} · {candidate.years_experience ?? 0} yrs · {candidate.state ?? '—'}
            {candidate.dot_number ? ` · DOT# ${candidate.dot_number}` : ''}
          </p>
          <span className="status-badge" style={{ background: `${st.color}18`, color: st.color, marginTop: 8 }}>
            <span className="badge-dot" style={{ background: st.color }} />{st.label}
          </span>
        </div>
      </header>

      <section className="recruiter-followups-hero compact-hero">
        <DriverFollowUps
          crmUser={crmUser}
          followUps={followUps}
          onCreate={onCreateFollowUp}
          onComplete={onCompleteFollowUp}
          emphasis
        />
      </section>

      <div className="recruiter-driver-grid">
        <div className="recruiter-driver-col">
          <div className="d-section">
            <DriverContactEditor candidate={candidate} onSave={onSaveContact} large />
          </div>

          <div className="d-section">
            <div className="d-section-title">Current Stage</div>
            <div className="stage-select stage-select-large">
              {STAGES.map(s => (
                <button
                  key={s.key}
                  type="button"
                  className={`stage-opt${s.key === candidate.stage ? ' active-stage' : ''}`}
                  onClick={() => onStageChange(s.key)}
                >
                  <i className={`ti ${s.icon}`} style={{ color: s.color, fontSize: 16 }} />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="d-section">
            <div className="d-section-title">Notes ({notes.length})</div>
            {notes.map(n => (
              <div key={n.id} className="note-card-large">
                <div>{n.content}</div>
                <div className="note-card-meta">
                  {n.author_name} · {relativeTime(n.created_at)}
                  <button type="button" className="note-delete" onClick={() => onDeleteNote(n.id)}><i className="ti ti-trash" /></button>
                </div>
              </div>
            ))}
            <div className="note-box">
              <textarea value={noteInput} onChange={e => setNoteInput(e.target.value)} placeholder="Add a note about this driver…" rows={4} />
              <div className="note-actions">
                <button type="button" className="btn btn-gold" onClick={saveNote}><i className="ti ti-send" /> Save note</button>
              </div>
            </div>
          </div>
        </div>

        <div className="recruiter-driver-col">
          {linkPending && onLinkCdlDriver && (
            <div className="d-section">
              <CdlLinkPanel candidate={candidate} onLinkDriver={onLinkCdlDriver} onLinked={() => onCdlLinked?.()} />
            </div>
          )}

          <div className="d-section">
            <div className="d-section-title">CDL Score</div>
            <div className="cdl-score-cards">
              <div className="cdl-score-card">
                <div className="cdl-score-num" style={{ color: scCol }}>{candidate.cdl_score ?? '—'}</div>
                <div className="cdl-score-label">Score</div>
              </div>
              <button type="button" className="btn btn-gold" onClick={onOpenCdlScore}>
                <i className="ti ti-external-link" /> Open CDL Score
              </button>
            </div>
          </div>

          <div className="d-section">
            <div className="d-section-title">Hiring timeline</div>
            {timeline.length === 0 ? (
              <p className="attach-empty">Change stage to add milestones.</p>
            ) : (
              <div className="timeline">
                {timeline.map((t, ti) => (
                  <div key={t.id} className="tl-item">
                    <div className="tl-left">
                      <div className="tl-dot" style={{ background: `${t.color ?? '#8fa3c0'}22`, color: t.color ?? '#8fa3c0' }}>
                        <i className={`ti ${t.is_done ? 'ti-check' : 'ti-clock'}`} />
                      </div>
                      {ti < timeline.length - 1 && <div className="tl-line" />}
                    </div>
                    <div className="tl-right">
                      <div className="tl-label">{t.label}</div>
                      <div className="tl-date">{t.event_date ?? ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DriverAttachments
            candidateId={candidate.id}
            companyId={companyId}
            uploadedById={crmUser.id}
            attachments={attachments}
            onRefresh={onRefreshAttachments}
            onError={onUploadError}
          />
        </div>
      </div>
    </div>
  );
}
