import { useRef, useState } from 'react';
import type { CrmCandidateAttachment } from '../lib/types';
import { ATTACHMENT_PRESETS, deleteCandidateAttachment, getAttachmentDownloadUrl, uploadCandidateAttachment } from '../lib/attachments';

interface Props {
  candidateId: string;
  companyId: string;
  uploadedById: string;
  attachments: CrmCandidateAttachment[];
  onRefresh: () => void | Promise<void>;
  onError?: (message: string) => void;
}

export function DriverAttachments({ candidateId, companyId, uploadedById, attachments, onRefresh, onError }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [label, setLabel] = useState('MVR');
  const [customLabel, setCustomLabel] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const effectiveLabel = label === 'Other' ? customLabel.trim() || 'Document' : label;

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setUploadError('');
    const res = await uploadCandidateAttachment(companyId, candidateId, file, effectiveLabel, uploadedById);
    setUploading(false);
    if (res.ok) {
      await onRefresh();
      setCustomLabel('');
      if (fileRef.current) fileRef.current.value = '';
    } else {
      const msg = res.error ?? 'Upload failed';
      setUploadError(msg);
      onError?.(msg);
    }
  };

  const openFile = async (path: string) => {
    const url = await getAttachmentDownloadUrl(path);
    if (url) window.open(url, '_blank');
  };

  const remove = async (a: CrmCandidateAttachment) => {
    if (!confirm(`Remove ${a.label}?`)) return;
    await deleteCandidateAttachment(a.id, a.storage_path);
    onRefresh();
  };

  return (
    <div className="d-section">
      <div className="d-section-title">Documents &amp; files</div>
      <div className="attach-upload-row">
        <select className="assign-input" value={label} onChange={e => setLabel(e.target.value)}>
          {ATTACHMENT_PRESETS.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        {label === 'Other' && (
          <input className="assign-input" placeholder="Custom name" value={customLabel} onChange={e => setCustomLabel(e.target.value)} />
        )}
        <button type="button" className="btn btn-gold" disabled={uploading} onClick={() => fileRef.current?.click()}>
          {uploading ? 'Uploading…' : <><i className="ti ti-upload" /> Attach file</>}
        </button>
        <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={e => upload(e.target.files?.[0])} />
      </div>
      {uploadError && <p className="attach-error">{uploadError}</p>}
      {attachments.length === 0 ? (
        <p className="attach-empty">MVR, PSP, drug test, CDL, medical card, or any custom document.</p>
      ) : (
        <ul className="attach-list">
          {attachments.map(a => (
            <li key={a.id} className="attach-item">
              <button type="button" className="attach-item-main" onClick={() => openFile(a.storage_path)}>
                <i className="ti ti-file" />
                <span>
                  <strong>{a.label}</strong>
                  <span className="attach-filename">{a.file_name}</span>
                </span>
              </button>
              <button type="button" className="attach-delete" onClick={() => remove(a)} title="Remove">
                <i className="ti ti-trash" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
