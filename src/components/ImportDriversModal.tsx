import { useRef, useState } from 'react';
import { downloadImportTemplate, parseImportFile, type ImportDriverRow } from '../lib/importDrivers';

interface Props {
  onClose: () => void;
  onImport: (rows: ImportDriverRow[]) => Promise<number>;
}

export function ImportDriversModal({ onClose, onImport }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<ImportDriverRow[]>([]);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const [fileName, setFileName] = useState('');

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setFileName(file.name);
    try {
      const parsed = await parseImportFile(file);
      setRows(parsed);
      if (parsed.length === 0) setError('No valid rows found — check column headers.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read file');
      setRows([]);
    }
  };

  const submit = async () => {
    if (rows.length === 0) return;
    setImporting(true);
    const n = await onImport(rows);
    setImporting(false);
    if (n > 0) onClose();
  };

  return (
    <div
      className="modal-bg open"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal import-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">
          <i className="ti ti-upload" style={{ color: 'var(--gold)', marginRight: 8 }} />
          Import drivers (CSV / Excel)
        </div>
        <p className="import-modal-desc">
          Drivers are added to your CRM <strong>without</strong> auto-creating CDL Score profiles (fast for large lists).
          Each row will show a short prompt to <strong>search CDL Score</strong> and pull scores when ready.
        </p>
        <div className="import-actions-row">
          <button type="button" className="btn btn-ghost" onClick={downloadImportTemplate}>
            <i className="ti ti-download" /> Download template
          </button>
          <button type="button" className="btn btn-gold" onClick={() => inputRef.current?.click()}>
            <i className="ti ti-upload" /> Choose file
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx,.xls,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            style={{ display: 'none' }}
            onChange={e => {
              onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
        {fileName && <p className="import-file-name"><i className="ti ti-file" /> {fileName}</p>}
        {error && <p className="import-error">{error}</p>}
        {rows.length > 0 && (
          <div className="import-preview">
            <p className="import-preview-title">{rows.length} drivers ready to import</p>
            <div className="import-preview-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>CDL</th>
                    <th>State</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 8).map((r, i) => (
                    <tr key={i}>
                      <td>{r.first_name} {r.last_name}</td>
                      <td>{r.phone ?? '—'}</td>
                      <td>{r.cdl_class}</td>
                      <td>{r.state ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 8 && <p className="import-more">+ {rows.length - 8} more…</p>}
            </div>
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="btn btn-gold"
            disabled={importing || rows.length === 0}
            onClick={submit}
          >
            {importing ? 'Importing…' : `Import ${rows.length || ''} drivers`.trim()}
          </button>
        </div>
      </div>
    </div>
  );
}
