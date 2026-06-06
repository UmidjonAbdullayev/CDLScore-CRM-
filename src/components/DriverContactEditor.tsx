import { useEffect, useState } from 'react';
import type { CrmCandidate } from '../lib/types';

export interface DriverContactPatch {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  dot_number: string;
  years_experience: number | null;
  state: string;
  cdl_class: string;
  endorsements: string;
}

interface Props {
  candidate: CrmCandidate;
  onSave: (patch: DriverContactPatch) => Promise<boolean>;
  large?: boolean;
}

function toPatch(c: CrmCandidate): DriverContactPatch {
  return {
    first_name: c.first_name,
    last_name: c.last_name,
    phone: c.phone ?? '',
    email: c.email ?? '',
    dot_number: c.dot_number ?? '',
    years_experience: c.years_experience,
    state: c.state ?? '',
    cdl_class: c.cdl_class,
    endorsements: c.endorsements ?? '',
  };
}

export function DriverContactEditor({ candidate, onSave, large }: Props) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<DriverContactPatch>(() => toPatch(candidate));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) setForm(toPatch(candidate));
  }, [candidate, editing]);

  const save = async () => {
    setSaving(true);
    const ok = await onSave(form);
    setSaving(false);
    if (ok) setEditing(false);
  };

  const cls = large ? 'driver-contact-editor large' : 'driver-contact-editor';

  if (!editing) {
    return (
      <div className={cls}>
        <div className="d-section-title-row">
          <span className="d-section-title">Contact & Details</span>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 12, height: 28 }} onClick={() => setEditing(true)}>
            <i className="ti ti-edit" /> Edit
          </button>
        </div>
        <div className="d-grid">
          <div className="d-field"><div className="d-field-label">Name</div><div className="d-field-val">{candidate.full_name}</div></div>
          <div className="d-field"><div className="d-field-label">Phone</div><div className="d-field-val">{candidate.phone ?? '—'}</div></div>
          <div className="d-field"><div className="d-field-label">Email</div><div className="d-field-val" style={{ fontSize: 12 }}>{candidate.email ?? '—'}</div></div>
          <div className="d-field"><div className="d-field-label">DOT#</div><div className="d-field-val">{candidate.dot_number ?? '—'}</div></div>
          <div className="d-field"><div className="d-field-label">Experience</div><div className="d-field-val">{candidate.years_experience ?? 0} years</div></div>
          <div className="d-field"><div className="d-field-label">State / CDL</div><div className="d-field-val">{candidate.state ?? '—'} · {candidate.cdl_class}</div></div>
          <div className="d-field"><div className="d-field-label">Endorsements</div><div className="d-field-val">{candidate.endorsements || 'None'}</div></div>
          <div className="d-field"><div className="d-field-label">Source</div><div className="d-field-val">{candidate.source ?? '—'}</div></div>
        </div>
      </div>
    );
  }

  return (
    <div className={cls}>
      <div className="d-section-title-row">
        <span className="d-section-title">Edit contact & details</span>
      </div>
      <div className="driver-contact-form">
        <div className="form-row">
          <div className="form-group">
            <label>First name</label>
            <input value={form.first_name} onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Last name</label>
            <input value={form.last_name} onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Phone</label>
            <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>DOT number</label>
            <input value={form.dot_number} onChange={e => setForm(f => ({ ...f, dot_number: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Years experience</label>
            <input type="number" min={0} value={form.years_experience ?? ''} onChange={e => setForm(f => ({ ...f, years_experience: e.target.value === '' ? null : Number(e.target.value) }))} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>State</label>
            <input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>CDL class</label>
            <input value={form.cdl_class} onChange={e => setForm(f => ({ ...f, cdl_class: e.target.value }))} />
          </div>
        </div>
        <div className="form-group">
          <label>Endorsements</label>
          <input value={form.endorsements} onChange={e => setForm(f => ({ ...f, endorsements: e.target.value }))} />
        </div>
        <div className="driver-contact-actions">
          <button type="button" className="btn btn-ghost" onClick={() => { setEditing(false); setForm(toPatch(candidate)); }}>Cancel</button>
          <button type="button" className="btn btn-gold" disabled={saving || !form.first_name.trim() || !form.last_name.trim()} onClick={save}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
