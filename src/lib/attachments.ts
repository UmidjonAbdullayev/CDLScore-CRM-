import { supabase } from './supabase';

const BUCKET = 'crm-attachments';

export async function uploadCandidateAttachment(
  companyId: string,
  candidateId: string,
  file: File,
  label: string,
  uploadedById: string,
): Promise<{ ok: boolean; error?: string }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${companyId}/${candidateId}/${crypto.randomUUID()}_${safeName}`;

  const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: false,
    contentType: file.type || undefined,
  });

  if (upErr) return { ok: false, error: upErr.message };

  const { error: dbErr } = await supabase.from('crm_candidate_attachments').insert({
    company_id: companyId,
    candidate_id: candidateId,
    label: label.trim() || 'Document',
    file_name: file.name,
    storage_path: path,
    mime_type: file.type || null,
    file_size: file.size,
    uploaded_by_id: uploadedById,
  });

  if (dbErr) {
    await supabase.storage.from(BUCKET).remove([path]);
    return { ok: false, error: dbErr.message };
  }

  return { ok: true };
}

export async function getAttachmentDownloadUrl(storagePath: string): Promise<string | null> {
  const { data } = await supabase.storage.from(BUCKET).createSignedUrl(storagePath, 3600);
  return data?.signedUrl ?? null;
}

export async function deleteCandidateAttachment(id: string, storagePath: string): Promise<boolean> {
  const { error: dbErr } = await supabase.from('crm_candidate_attachments').delete().eq('id', id);
  if (dbErr) return false;
  await supabase.storage.from(BUCKET).remove([storagePath]);
  return true;
}

export const ATTACHMENT_PRESETS = [
  'MVR',
  'PSP',
  'Drug test results',
  'CDL',
  'Medical card',
  'Other',
] as const;
