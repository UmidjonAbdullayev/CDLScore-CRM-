import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { CrmUser } from '../lib/types';
import {
  CARRIER_PROFILE_SECTIONS,
  emptyCarrierProfile,
  type CrmCarrierProfileBundle,
  type CrmCarrierProfileFields,
} from '../lib/carrierProfile';

interface Props {
  crmUser: CrmUser;
}

export function CarrierProfilePage({ crmUser }: Props) {
  const [bundle, setBundle] = useState<CrmCarrierProfileBundle | null>(null);
  const [profile, setProfile] = useState<CrmCarrierProfileFields>(emptyCarrierProfile());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const isAdmin = crmUser.role === 'admin';

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc('crm_get_carrier_profile');
    if (!error && data) {
      const b = data as CrmCarrierProfileBundle;
      setBundle(b);
      setProfile({ ...emptyCarrierProfile(), ...(b.profile ?? {}) });
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!bundle) return;
    setSaving(true);
    const payload = { company_id: bundle.company_id, ...profile, updated_at: new Date().toISOString() };
    const { error } = await supabase.from('crm_carrier_profiles').upsert(payload);
    setSaving(false);
    if (error) return;
    setEditing(false);
    await load();
  };

  if (loading) {
    return <div className="login-page" style={{ minHeight: 200 }}><div className="spinner" /></div>;
  }

  if (!bundle) {
    return <div className="empty-state">Could not load carrier information.</div>;
  }

  return (
    <div className="view-page carrier-profile-page">
      <div className="carrier-profile-hero">
        <div>
          <h2 className="carrier-profile-name">{bundle.name}</h2>
          <p className="carrier-profile-sub">
            MC# {bundle.mc_number} · {bundle.email}
          </p>
        </div>
        {isAdmin && (
          <button type="button" className="btn btn-gold" onClick={() => (editing ? save() : setEditing(true))} disabled={saving}>
            <i className={`ti ${editing ? 'ti-device-floppy' : 'ti-edit'}`} />
            {saving ? 'Saving…' : editing ? 'Save profile' : 'Edit carrier info'}
          </button>
        )}
      </div>

      {CARRIER_PROFILE_SECTIONS.map(section => (
        <div key={section.title} className="widget-card carrier-profile-section">
          <div className="widget-title">
            <i className={`ti ${section.icon}`} style={{ color: 'var(--gold)', marginRight: 8 }} />
            {section.title}
          </div>
          <div className="carrier-profile-grid">
            {section.fields.map(field => {
              const val = profile[field.key];
              if (editing && isAdmin) {
                return (
                  <div key={field.key} className="form-group carrier-profile-field">
                    <label>{field.label}</label>
                    <textarea
                      rows={2}
                      placeholder={field.placeholder}
                      value={val ?? ''}
                      onChange={e => setProfile(p => ({ ...p, [field.key]: e.target.value || null }))}
                    />
                  </div>
                );
              }
              return (
                <div key={field.key} className="d-field carrier-profile-read">
                  <div className="d-field-label">{field.label}</div>
                  <div className="d-field-val">{val?.trim() ? val : '—'}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {editing && isAdmin && (
        <div className="carrier-profile-actions">
          <button type="button" className="btn btn-ghost" onClick={() => { setEditing(false); setProfile({ ...emptyCarrierProfile(), ...(bundle.profile ?? {}) }); }}>
            Cancel
          </button>
          <button type="button" className="btn btn-gold" disabled={saving} onClick={save}>
            {saving ? 'Saving…' : 'Save all sections'}
          </button>
        </div>
      )}
    </div>
  );
}
