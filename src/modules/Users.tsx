import { useState } from 'react';
import type { AdminAdapter } from '../lib/types';
import { useAsync } from '../components/Shell';

export function Users({ adapter }: { adapter: AdminAdapter }) {
  const [q, setQ] = useState('');
  const { data, refresh, loading } = useAsync(() => adapter.users.list({ q }), [q]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({ email: '', role: 'Examiner' });

  async function invite() {
    await adapter.users.invite(form);
    setInviteOpen(false);
    setForm({ email: '', role: 'Examiner' });
    refresh();
  }

  async function action(label: string, fn: () => Promise<void>, warn?: string) {
    if (warn && !confirm(warn)) return;
    await fn();
    refresh();
    console.info(label);
  }

  return (
    <>
      <div className="la-row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
        <h1 className="la-h1">Users</h1>
        <button className="la-btn primary" onClick={() => setInviteOpen(true)}>+ Invite user</button>
      </div>
      <p className="la-sub">Everyone with access to {adapter.product.name}. Invite, change roles, reset MFA, end sessions.</p>

      <div className="la-row" style={{ marginBottom: 12 }}>
        <input className="la-input" placeholder="Search by name or email…" value={q} onChange={e => setQ(e.target.value)} style={{ maxWidth: 340 }} />
      </div>

      {inviteOpen && (
        <div className="la-card" style={{ marginBottom: 14, borderColor: 'var(--la-accent)' }}>
          <div className="la-card-h"><span className="la-card-t">Invite a user</span><button className="la-btn ghost" onClick={() => setInviteOpen(false)}>Cancel</button></div>
          <p className="la-card-d">They will receive a sign-in link by email. The link expires in 7 days.</p>
          <div className="la-grid-2">
            <div className="la-field"><label className="la-field-l">Email address</label><input className="la-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div className="la-field"><label className="la-field-l">Role</label><select className="la-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option>Tenant Admin</option><option>Examiner</option><option>Senior Examiner</option><option>Registrar</option><option>Analyst</option>
            </select></div>
          </div>
          <div className="la-row end"><button className="la-btn primary" onClick={invite} disabled={!form.email.includes('@')}>Send invite</button></div>
        </div>
      )}

      <div className="la-card" style={{ padding: 0 }}>
        <table className="la-table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>MFA</th><th>Last active</th><th></th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={7} className="la-empty">Loading…</td></tr>}
            {!loading && (data || []).map(u => (
              <tr key={u.id}>
                <td><strong>{u.displayName}</strong></td>
                <td style={{ fontSize: 13 }}>{u.email}</td>
                <td><span className="la-badge gray">{u.role}</span></td>
                <td><span className={`la-badge ${u.status === 'active' ? 'green' : u.status === 'invited' ? 'amber' : 'red'}`}>{u.status}</span></td>
                <td>{u.mfaEnabled ? <span className="la-badge green">on</span> : <span className="la-badge amber">off</span>}</td>
                <td style={{ fontSize: 12, color: 'var(--la-muted)' }}>{u.lastActiveAt ? new Date(u.lastActiveAt).toLocaleDateString('en-GB') : '—'}</td>
                <td><div className="la-row end">
                  <button className="la-btn ghost" onClick={() => action('reset mfa', () => adapter.users.resetMfa(u.id), `Reset MFA for ${u.displayName}? They will be required to set up MFA again on next sign-in.`)}>Reset MFA</button>
                  <button className="la-btn ghost danger" onClick={() => action('sign out', () => adapter.users.signOutAllSessions(u.id), `End all sessions for ${u.displayName}? They will be signed out everywhere immediately.`)}>End sessions</button>
                </div></td>
              </tr>
            ))}
            {!loading && !(data || []).length && <tr><td colSpan={7} className="la-empty"><div className="la-empty-t">No users match</div>Try a different search, or invite a new user.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
