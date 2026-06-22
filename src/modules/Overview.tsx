import type { AdminAdapter } from '../lib/types';
import { useAsync } from '../components/Shell';

export function Overview({ adapter }: { adapter: AdminAdapter }) {
  const tenants = useAsync(() => adapter.tenants.list(), []);
  const users = useAsync(() => adapter.users.list(), []);
  const health = useAsync(() => adapter.health.snapshot(), []);
  const audit = useAsync(() => adapter.audit.list({ limit: 6 }), []);

  const ts = tenants.data || [];
  const us = users.data || [];

  return (
    <>
      <h1 className="la-h1">Overview</h1>
      <p className="la-sub">{adapter.product.name} · {ts.length} tenants · {us.length} users · {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

      <div className="la-grid-3">
        <div className="la-card">
          <div className="la-stat-v">{ts.filter(t => t.status === 'active').length}</div>
          <div className="la-stat-l">Active tenants</div>
        </div>
        <div className="la-card">
          <div className="la-stat-v">{us.filter(u => u.status === 'active').length}</div>
          <div className="la-stat-l">Active users</div>
        </div>
        <div className="la-card">
          <div className="la-stat-v">{us.filter(u => u.mfaEnabled).length}/{us.length}</div>
          <div className="la-stat-l">MFA enabled</div>
        </div>
      </div>

      <div className="la-grid-2" style={{ marginTop: 14 }}>
        <div className="la-card">
          <div className="la-card-h"><span className="la-card-t">System health</span></div>
          {(health.data || []).map(h => (
            <div key={h.surface} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--la-line)' }}>
              <span>{h.surface}</span>
              <span><span className={`la-badge ${h.status}`}>{h.uptimePct.toFixed(2)}%</span> · {h.p95Ms}ms p95</span>
            </div>
          ))}
        </div>

        <div className="la-card">
          <div className="la-card-h"><span className="la-card-t">Latest activity</span></div>
          {(audit.data || []).map(a => (
            <div key={a.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--la-line)', fontSize: 13 }}>
              <div><strong>{a.actorName}</strong> · {a.action}</div>
              <div style={{ color: 'var(--la-muted)', fontSize: 12 }}>{a.resourceType} {a.resourceId} · {new Date(a.at).toLocaleString('en-GB')}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
