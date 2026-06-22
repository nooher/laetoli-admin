import { useState } from 'react';
import type { AdminAdapter, Tenant } from '../lib/types';
import { useAsync } from '../components/Shell';

export function Tenants({ adapter }: { adapter: AdminAdapter }) {
  const { data, refresh, loading } = useAsync(() => adapter.tenants.list(), []);
  const [newOpen, setNewOpen] = useState(false);
  const [form, setForm] = useState({ name: '', primaryContactEmail: '', plan: 'trial' as Tenant['plan'], seats: 5 });

  async function save() {
    await adapter.tenants.create(form);
    setNewOpen(false);
    setForm({ name: '', primaryContactEmail: '', plan: 'trial', seats: 5 });
    refresh();
  }

  async function suspend(id: string) {
    if (!confirm('This will block all users in this tenant from signing in. They can be restored later. Continue?')) return;
    await adapter.tenants.suspend(id);
    refresh();
  }

  return (
    <>
      <div className="la-row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
        <h1 className="la-h1">Tenants</h1>
        <button className="la-btn primary" onClick={() => setNewOpen(true)}>+ New tenant</button>
      </div>
      <p className="la-sub">The organisations that use this product. Each has its own users, branding, billing and audit trail.</p>

      {newOpen && (
        <div className="la-card" style={{ marginBottom: 14, borderColor: 'var(--la-accent)' }}>
          <div className="la-card-h"><span className="la-card-t">Create tenant</span><button className="la-btn ghost" onClick={() => setNewOpen(false)}>Cancel</button></div>
          <div className="la-grid-2">
            <div className="la-field"><label className="la-field-l">Organisation name</label><input className="la-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ministry of Health" /></div>
            <div className="la-field"><label className="la-field-l">Primary contact</label><input className="la-input" type="email" value={form.primaryContactEmail} onChange={e => setForm({ ...form, primaryContactEmail: e.target.value })} placeholder="admin@org.tz" /></div>
            <div className="la-field"><label className="la-field-l">Plan</label><select className="la-select" value={form.plan} onChange={e => setForm({ ...form, plan: e.target.value as Tenant['plan'] })}>
              <option value="trial">Trial</option><option value="standard">Standard</option><option value="pro">Pro</option><option value="enterprise">Enterprise</option><option value="government">Government</option>
            </select></div>
            <div className="la-field"><label className="la-field-l">Seats</label><input className="la-input" type="number" min={1} value={form.seats} onChange={e => setForm({ ...form, seats: +e.target.value })} /></div>
          </div>
          <div className="la-row end"><button className="la-btn primary" onClick={save} disabled={!form.name || !form.primaryContactEmail}>Create</button></div>
        </div>
      )}

      <div className="la-card" style={{ padding: 0 }}>
        <table className="la-table">
          <thead><tr><th>Name</th><th>Plan</th><th>Status</th><th>Seats</th><th>Primary contact</th><th>Created</th><th></th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={7} className="la-empty">Loading…</td></tr>}
            {!loading && (data || []).map(t => (
              <tr key={t.id}>
                <td><strong>{t.name}</strong>{t.region && <div style={{ fontSize: 12, color: 'var(--la-muted)' }}>{t.region}</div>}</td>
                <td><span className="la-badge gray">{t.plan}</span></td>
                <td><span className={`la-badge ${t.status === 'active' ? 'green' : t.status === 'suspended' ? 'amber' : 'gray'}`}>{t.status}</span></td>
                <td className="num">{t.seatsUsed}/{t.seats}</td>
                <td style={{ fontSize: 13 }}>{t.primaryContactEmail}</td>
                <td style={{ fontSize: 12, color: 'var(--la-muted)' }}>{new Date(t.createdAt).toLocaleDateString('en-GB')}</td>
                <td><div className="la-row end">
                  {t.status === 'active' && <button className="la-btn ghost danger" onClick={() => suspend(t.id)}>Suspend</button>}
                </div></td>
              </tr>
            ))}
            {!loading && !(data || []).length && <tr><td colSpan={7} className="la-empty"><div className="la-empty-t">No tenants yet</div>Create the first tenant to get started.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
