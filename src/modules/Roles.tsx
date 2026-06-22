import { useState } from 'react';
import type { AdminAdapter } from '../lib/types';
import { useAsync } from '../components/Shell';

export function Roles({ adapter }: { adapter: AdminAdapter }) {
  const { data: roles, refresh, loading } = useAsync(() => adapter.roles.list(), []);
  const { data: perms } = useAsync(() => adapter.roles.permissions(), []);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', permissions: [] as string[] });

  async function save() {
    await adapter.roles.create(form);
    setOpen(false);
    setForm({ name: '', description: '', permissions: [] });
    refresh();
  }

  function togglePerm(key: string) {
    setForm(f => ({ ...f, permissions: f.permissions.includes(key) ? f.permissions.filter(p => p !== key) : [...f.permissions, key] }));
  }

  return (
    <>
      <div className="la-row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
        <h1 className="la-h1">Roles &amp; permissions</h1>
        <button className="la-btn primary" onClick={() => setOpen(true)}>+ New role</button>
      </div>
      <p className="la-sub">Built-in roles cover the common cases. Add custom roles when you need a different mix of permissions.</p>

      {open && (
        <div className="la-card" style={{ marginBottom: 14, borderColor: 'var(--la-accent)' }}>
          <div className="la-card-h"><span className="la-card-t">New role</span><button className="la-btn ghost" onClick={() => setOpen(false)}>Cancel</button></div>
          <div className="la-grid-2">
            <div className="la-field"><label className="la-field-l">Role name</label><input className="la-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Junior Reviewer" /></div>
            <div className="la-field"><label className="la-field-l">Description</label><input className="la-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What can holders of this role do?" /></div>
          </div>
          <div className="la-field">
            <label className="la-field-l">Permissions ({form.permissions.length} selected)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, maxHeight: 280, overflowY: 'auto', border: '1px solid var(--la-line)', padding: 10, borderRadius: 10 }}>
              {(perms || []).map(p => (
                <label key={p.key} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.permissions.includes(p.key)} onChange={() => togglePerm(p.key)} />
                  <div><div><strong>{p.key}</strong></div><div style={{ color: 'var(--la-muted)', fontSize: 12 }}>{p.description}</div></div>
                </label>
              ))}
            </div>
          </div>
          <div className="la-row end"><button className="la-btn primary" onClick={save} disabled={!form.name || !form.permissions.length}>Create role</button></div>
        </div>
      )}

      <div className="la-card" style={{ padding: 0 }}>
        <table className="la-table">
          <thead><tr><th>Role</th><th>Description</th><th>Permissions</th><th>Members</th><th></th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="la-empty">Loading…</td></tr>}
            {!loading && (roles || []).map(r => (
              <tr key={r.id}>
                <td><strong>{r.name}</strong>{r.builtin && <span className="la-badge gray" style={{ marginLeft: 6 }}>built-in</span>}</td>
                <td style={{ fontSize: 13 }}>{r.description}</td>
                <td style={{ fontSize: 12 }}>{r.permissions.length === 1 && r.permissions[0] === '*' ? 'all' : r.permissions.slice(0, 3).map(p => <span key={p} className="la-mono" style={{ marginRight: 4 }}>{p}</span>)}{r.permissions.length > 3 && ` +${r.permissions.length - 3}`}</td>
                <td className="num">{r.memberCount}</td>
                <td><div className="la-row end">
                  {!r.builtin && <button className="la-btn ghost danger" onClick={async () => { if (confirm(`Delete role "${r.name}"? ${r.memberCount} users will lose this role.`)) { await adapter.roles.delete(r.id); refresh(); } }}>Delete</button>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
