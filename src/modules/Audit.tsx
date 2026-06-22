import { useState } from 'react';
import type { AdminAdapter } from '../lib/types';
import { useAsync } from '../components/Shell';

export function Audit({ adapter }: { adapter: AdminAdapter }) {
  const [action, setAction] = useState('');
  const { data, loading } = useAsync(() => adapter.audit.list({ action: action || undefined, limit: 200 }), [action]);

  async function exportCsv() {
    const r = await adapter.audit.export();
    window.open(r.url, '_blank');
  }

  return (
    <>
      <div className="la-row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
        <h1 className="la-h1">Audit log</h1>
        <button className="la-btn" onClick={exportCsv}>Export CSV</button>
      </div>
      <p className="la-sub">Immutable record of every state change. Each entry includes the actor, action, resource and outcome.</p>

      <div className="la-row" style={{ marginBottom: 12 }}>
        <select className="la-select" style={{ maxWidth: 240 }} value={action} onChange={e => setAction(e.target.value)}>
          <option value="">All actions</option>
          <option value="login">Sign-in attempts</option>
          <option value="user.invite">User invitations</option>
          <option value="application.approve">Approvals</option>
          <option value="application.reject">Rejections</option>
          <option value="certificate.issue">Certificates issued</option>
        </select>
      </div>

      <div className="la-card" style={{ padding: 0 }}>
        <table className="la-table">
          <thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Resource</th><th>Outcome</th><th>IP</th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={6} className="la-empty">Loading…</td></tr>}
            {!loading && (data || []).map(a => (
              <tr key={a.id}>
                <td style={{ fontSize: 12, color: 'var(--la-muted)' }}>{new Date(a.at).toLocaleString('en-GB')}</td>
                <td style={{ fontSize: 13 }}><strong>{a.actorName}</strong></td>
                <td><span className="la-mono">{a.action}</span></td>
                <td style={{ fontSize: 13 }}>{a.resourceType} · {a.resourceId}</td>
                <td><span className={`la-badge ${a.outcome === 'success' ? 'green' : a.outcome === 'denied' ? 'amber' : 'red'}`}>{a.outcome}</span></td>
                <td style={{ fontSize: 12, color: 'var(--la-muted)' }}>{a.ip || '—'}</td>
              </tr>
            ))}
            {!loading && !(data || []).length && <tr><td colSpan={6} className="la-empty"><div className="la-empty-t">No entries</div>Nothing matches your filter.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
