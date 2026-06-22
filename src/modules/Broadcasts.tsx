import { useState } from 'react';
import type { AdminAdapter, Broadcast } from '../lib/types';
import { useAsync } from '../components/Shell';

export function Broadcasts({ adapter }: { adapter: AdminAdapter }) {
  const { data, refresh, loading } = useAsync(() => adapter.broadcasts.list(), []);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<Broadcast>>({ title: '', body: '', audience: 'all' });

  async function send() {
    await adapter.broadcasts.send(form);
    setOpen(false);
    setForm({ title: '', body: '', audience: 'all' });
    refresh();
  }

  return (
    <>
      <div className="la-row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
        <h1 className="la-h1">Broadcasts</h1>
        <button className="la-btn primary" onClick={() => setOpen(true)}>+ New broadcast</button>
      </div>
      <p className="la-sub">Maintenance notices, releases, policy changes. Appears as an in-product banner and an email to the audience.</p>

      {open && (
        <div className="la-card" style={{ marginBottom: 14, borderColor: 'var(--la-accent)' }}>
          <div className="la-card-h"><span className="la-card-t">New broadcast</span><button className="la-btn ghost" onClick={() => setOpen(false)}>Cancel</button></div>
          <div className="la-field"><label className="la-field-l">Title</label><input className="la-input" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Scheduled maintenance — Sunday 02:00 EAT" /></div>
          <div className="la-field"><label className="la-field-l">Body</label><textarea className="la-textarea" value={form.body || ''} onChange={e => setForm({ ...form, body: e.target.value })} placeholder="Explain what is happening, when, and what to expect." /></div>
          <div className="la-field"><label className="la-field-l">Audience</label><select className="la-select" value={form.audience} onChange={e => setForm({ ...form, audience: e.target.value as Broadcast['audience'] })}>
            <option value="all">All users</option>
            <option value="admins">Admins only</option>
            <option value="tenant">Single tenant</option>
          </select></div>
          <div className="la-row end"><button className="la-btn primary" onClick={send} disabled={!form.title || !form.body}>Send now</button></div>
        </div>
      )}

      <div className="la-card" style={{ padding: 0 }}>
        <table className="la-table">
          <thead><tr><th>Title</th><th>Audience</th><th>Status</th><th>Sent</th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={4} className="la-empty">Loading…</td></tr>}
            {!loading && (data || []).map(b => (
              <tr key={b.id}>
                <td><strong>{b.title}</strong><div style={{ fontSize: 12, color: 'var(--la-muted)' }}>{b.body.slice(0, 90)}{b.body.length > 90 ? '…' : ''}</div></td>
                <td><span className="la-badge gray">{b.audience}</span></td>
                <td><span className={`la-badge ${b.status === 'sent' ? 'green' : 'amber'}`}>{b.status}</span></td>
                <td style={{ fontSize: 12, color: 'var(--la-muted)' }}>{b.sentAt ? new Date(b.sentAt).toLocaleString('en-GB') : '—'}</td>
              </tr>
            ))}
            {!loading && !(data || []).length && <tr><td colSpan={4} className="la-empty"><div className="la-empty-t">No broadcasts yet</div>Send your first announcement when you need to reach users.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
