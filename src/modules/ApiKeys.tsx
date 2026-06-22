import { useState } from 'react';
import type { AdminAdapter } from '../lib/types';
import { useAsync } from '../components/Shell';

export function ApiKeys({ adapter }: { adapter: AdminAdapter }) {
  const { data, refresh, loading } = useAsync(() => adapter.apiKeys.list(), []);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ label: '', scopes: '' });
  const [issued, setIssued] = useState<{ prefix: string; secret: string } | null>(null);

  async function issue() {
    const r = await adapter.apiKeys.issue({ label: form.label, scopes: form.scopes.split(',').map(s => s.trim()).filter(Boolean) });
    setIssued({ prefix: r.key.prefix, secret: r.secret });
    setForm({ label: '', scopes: '' });
    refresh();
  }

  return (
    <>
      <div className="la-row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
        <h1 className="la-h1">API keys</h1>
        <button className="la-btn primary" onClick={() => { setOpen(true); setIssued(null); }}>+ Issue key</button>
      </div>
      <p className="la-sub">Programmatic access to {adapter.product.name}. Scope each key narrowly — a stolen narrow key is much less damaging than a broad one.</p>

      {issued && (
        <div className="la-card" style={{ marginBottom: 14, borderColor: 'var(--la-warn)' }}>
          <div className="la-card-t" style={{ color: 'var(--la-warn)' }}>Copy this secret now</div>
          <p className="la-card-d">This is the only time the full secret is shown. After you close this banner you will only see the prefix.</p>
          <div className="la-mono" style={{ padding: 12, fontSize: 14, wordBreak: 'break-all' }}>{issued.secret}</div>
          <div className="la-row end" style={{ marginTop: 10 }}><button className="la-btn" onClick={() => navigator.clipboard?.writeText(issued.secret)}>Copy</button><button className="la-btn primary" onClick={() => setIssued(null)}>I've copied it</button></div>
        </div>
      )}

      {open && !issued && (
        <div className="la-card" style={{ marginBottom: 14, borderColor: 'var(--la-accent)' }}>
          <div className="la-card-h"><span className="la-card-t">Issue an API key</span><button className="la-btn ghost" onClick={() => setOpen(false)}>Cancel</button></div>
          <div className="la-field"><label className="la-field-l">Label (what is it for?)</label><input className="la-input" value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} placeholder="e.g. Mobile app · production" /></div>
          <div className="la-field"><label className="la-field-l">Scopes</label><input className="la-input" value={form.scopes} onChange={e => setForm({ ...form, scopes: e.target.value })} placeholder="search.read, application.create" /><div style={{ fontSize: 12, color: 'var(--la-muted)', marginTop: 4 }}>Comma-separated. Use the narrowest set that gets the job done.</div></div>
          <div className="la-row end"><button className="la-btn primary" onClick={issue} disabled={!form.label}>Issue key</button></div>
        </div>
      )}

      <div className="la-card" style={{ padding: 0 }}>
        <table className="la-table">
          <thead><tr><th>Label</th><th>Prefix</th><th>Scopes</th><th>Last used</th><th>Issued by</th><th></th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={6} className="la-empty">Loading…</td></tr>}
            {!loading && (data || []).map(k => (
              <tr key={k.id}>
                <td><strong>{k.label}</strong></td>
                <td><span className="la-mono">{k.prefix}…</span></td>
                <td style={{ fontSize: 12 }}>{k.scopes.map(s => <span key={s} className="la-mono" style={{ marginRight: 4 }}>{s}</span>)}</td>
                <td style={{ fontSize: 12, color: 'var(--la-muted)' }}>{k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleDateString('en-GB') : 'never'}</td>
                <td style={{ fontSize: 13 }}>{k.createdBy}</td>
                <td><div className="la-row end">
                  <button className="la-btn ghost" onClick={async () => { if (confirm('Rotate this key? The old secret stops working immediately and a new one is issued.')) { const r = await adapter.apiKeys.rotate(k.id); setIssued({ prefix: r.key.prefix, secret: r.secret }); refresh(); } }}>Rotate</button>
                  <button className="la-btn ghost danger" onClick={async () => { if (confirm(`Revoke "${k.label}"? Any integration using it stops working immediately.`)) { await adapter.apiKeys.revoke(k.id); refresh(); } }}>Revoke</button>
                </div></td>
              </tr>
            ))}
            {!loading && !(data || []).length && <tr><td colSpan={6} className="la-empty"><div className="la-empty-t">No API keys</div>Issue a key when you need to call {adapter.product.name} from another system.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
