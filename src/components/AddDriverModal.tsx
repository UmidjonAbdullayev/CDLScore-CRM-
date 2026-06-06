import { useState } from 'react';
import { STAGES } from '../lib/stages';

interface Props {
  onClose: () => void;
  onSave: (data: {
    first_name: string;
    last_name: string;
    phone: string;
    email: string;
    cdl_class: string;
    state: string;
    dot_number: string;
    years_experience: number;
    stage: string;
    endorsements: string;
    source: string;
  }) => Promise<void>;
}

export function AddDriverModal({ onClose, onSave }: Props) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cdlClass, setCdlClass] = useState('CDL-A');
  const [state, setState] = useState('');
  const [dot, setDot] = useState('');
  const [exp, setExp] = useState('');
  const [stage, setStage] = useState('lead');
  const [endorsements, setEndorsements] = useState('');
  const [source, setSource] = useState('Website');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!firstName.trim() || !lastName.trim() || saving) return;
    setSaving(true);
    await onSave({
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      phone,
      email,
      cdl_class: cdlClass,
      state,
      dot_number: dot,
      years_experience: parseInt(exp, 10) || 0,
      stage,
      endorsements,
      source,
    });
    setSaving(false);
  };

  return (
    <div className="modal-bg open" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-title"><i className="ti ti-user-plus" style={{ color: 'var(--gold)', marginRight: 8 }} />Add New Driver</div>
        <div className="form-row">
          <div className="form-group"><label>First Name</label><input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Marcus" /></div>
          <div className="form-group"><label>Last Name</label><input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Johnson" /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Phone</label><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 (555) 000-0000" /></div>
          <div className="form-group"><label>Email</label><input value={email} onChange={e => setEmail(e.target.value)} placeholder="driver@email.com" /></div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>CDL Class</label>
            <select value={cdlClass} onChange={e => setCdlClass(e.target.value)}>
              <option>CDL-A</option><option>CDL-B</option><option>CDL-C</option>
            </select>
          </div>
          <div className="form-group"><label>State</label><input value={state} onChange={e => setState(e.target.value)} placeholder="TX" /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>DOT#</label><input value={dot} onChange={e => setDot(e.target.value)} placeholder="3817264" /></div>
          <div className="form-group"><label>Experience (yrs)</label><input type="number" value={exp} onChange={e => setExp(e.target.value)} placeholder="5" /></div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Stage</label>
            <select value={stage} onChange={e => setStage(e.target.value)}>
              {STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Endorsements</label><input value={endorsements} onChange={e => setEndorsements(e.target.value)} placeholder="HazMat, Tanker" /></div>
        </div>
        <div className="form-group" style={{ marginBottom: 12 }}>
          <label>Source</label>
          <select value={source} onChange={e => setSource(e.target.value)}>
            <option>Website</option><option>Indeed</option><option>CDL Score</option><option>Referral</option><option>Cold Call</option><option>Job Fair</option>
          </select>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="button" className="btn btn-gold" onClick={submit} disabled={saving || !firstName.trim() || !lastName.trim()}>
            <i className="ti ti-circle-check" /> {saving ? 'Adding…' : 'Add Driver'}
          </button>
        </div>
      </div>
    </div>
  );
}
