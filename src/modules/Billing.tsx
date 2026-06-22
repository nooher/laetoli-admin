import type { AdminAdapter } from '../lib/types';
import { useAsync } from '../components/Shell';

export function Billing({ adapter }: { adapter: AdminAdapter }) {
  const { data: state, loading } = useAsync(() => adapter.billing.get(), []);
  const { data: invoices } = useAsync(() => adapter.billing.invoices(), []);

  if (loading || !state) return <><h1 className="la-h1">Billing &amp; plan</h1><p className="la-sub">Loading…</p></>;

  return (
    <>
      <h1 className="la-h1">Billing &amp; plan</h1>
      <p className="la-sub">Subscription tier, seats and usage. Invoices are kept here for 7 years per Tanzania revenue rules.</p>

      <div className="la-grid-3">
        <div className="la-card"><div className="la-stat-v">{state.plan}</div><div className="la-stat-l">Plan</div></div>
        <div className="la-card"><div className="la-stat-v"><span className={`la-badge ${state.status === 'active' ? 'green' : 'amber'}`}>{state.status}</span></div><div className="la-stat-l">Status</div></div>
        <div className="la-card"><div className="la-stat-v">{state.amountTzs ? `TSh ${state.amountTzs.toLocaleString()}` : 'Free'}</div><div className="la-stat-l">Recurring</div></div>
      </div>

      <div className="la-card" style={{ marginTop: 14 }}>
        <div className="la-card-h"><span className="la-card-t">Usage this period</span></div>
        {state.usageMeters.map(m => {
          const pct = Math.min(100, Math.round((m.used / m.included) * 100));
          return (
            <div key={m.key} style={{ marginBottom: 14 }}>
              <div className="la-row" style={{ justifyContent: 'space-between', fontSize: 13 }}>
                <span>{m.label}</span>
                <span><strong>{m.used.toLocaleString()}</strong> / {m.included.toLocaleString()} {m.unit}</span>
              </div>
              <div style={{ height: 8, background: 'var(--la-panel-2)', borderRadius: 4, overflow: 'hidden', marginTop: 4 }}>
                <div style={{ height: '100%', width: `${pct}%`, background: pct > 90 ? 'var(--la-warn)' : 'var(--la-accent)' }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="la-card" style={{ marginTop: 14, padding: 0 }}>
        <div className="la-card-h" style={{ padding: '14px 18px 0' }}><span className="la-card-t">Invoices</span></div>
        <table className="la-table">
          <thead><tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {(invoices || []).map(i => (
              <tr key={i.id}>
                <td><span className="la-mono">{i.id}</span></td>
                <td style={{ fontSize: 13 }}>{new Date(i.date).toLocaleDateString('en-GB')}</td>
                <td className="num">{i.amountTzs ? `TSh ${i.amountTzs.toLocaleString()}` : '—'}</td>
                <td><span className="la-badge green">{i.status}</span></td>
                <td><div className="la-row end">{i.url && <a className="la-btn ghost" href={i.url}>PDF</a>}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
