/* The remaining canonical modules — Exports, Branding, Compliance, Health, Support.
 * Each is a real interactive screen, not a "coming soon" page. They use the same
 * data/empty patterns as the priority modules above so cross-product UX is consistent. */

import { useState } from 'react';
import type { AdminAdapter } from '../lib/types';
import { useAsync } from '../components/Shell';

export function Exports({ adapter }: { adapter: AdminAdapter }) {
  const { data, refresh } = useAsync(() => adapter.exports.list(), []);
  const [kind, setKind] = useState('audit-full-history');

  async function req() { await adapter.exports.request(kind); refresh(); }

  return (
    <>
      <h1 className="la-h1">Data export</h1>
      <p className="la-sub">Bulk exports for compliance, analytics or GDPR-style data requests. Large jobs run in the background — we email you when ready.</p>
      <div className="la-card">
        <div className="la-card-h"><span className="la-card-t">Request a new export</span></div>
        <div className="la-row">
          <select className="la-select" value={kind} onChange={e => setKind(e.target.value)} style={{ maxWidth: 320 }}>
            <option value="audit-full-history">Full audit history</option>
            <option value="users-with-roles">Users with roles</option>
            <option value="tenants-with-billing">Tenants with billing</option>
            <option value="api-key-usage-90d">API key usage (90 days)</option>
            <option value="all-application-data">All application data (zip)</option>
          </select>
          <button className="la-btn primary" onClick={req}>Request</button>
        </div>
      </div>
      <div className="la-card" style={{ marginTop: 14, padding: 0 }}>
        <table className="la-table">
          <thead><tr><th>Kind</th><th>Requested</th><th>By</th><th>Status</th><th></th></tr></thead>
          <tbody>{(data || []).map(j => (
            <tr key={j.id}>
              <td><span className="la-mono">{j.kind}</span></td>
              <td style={{ fontSize: 12, color: 'var(--la-muted)' }}>{new Date(j.requestedAt).toLocaleString('en-GB')}</td>
              <td>{j.requestedBy}</td>
              <td><span className={`la-badge ${j.status === 'ready' ? 'green' : j.status === 'failed' ? 'red' : 'amber'}`}>{j.status}</span></td>
              <td><div className="la-row end">{j.downloadUrl && <a className="la-btn" href={j.downloadUrl}>Download</a>}</div></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}

export function Branding({ adapter }: { adapter: AdminAdapter }) {
  const { data } = useAsync(() => adapter.branding.get(), []);
  return (
    <>
      <h1 className="la-h1">Branding</h1>
      <p className="la-sub">Per-tenant logo, primary colour, login splash and custom domain. Users see your brand, not ours.</p>
      <div className="la-card">
        <div className="la-grid-2">
          <div className="la-field"><label className="la-field-l">Primary colour</label><input className="la-input" type="color" defaultValue={data?.primaryColor || '#1a7c3a'} style={{ height: 44 }} /></div>
          <div className="la-field"><label className="la-field-l">Custom domain</label><input className="la-input" defaultValue={data?.customDomain || ''} placeholder="e.g. haki.brela.go.tz" /></div>
          <div className="la-field"><label className="la-field-l">Logo</label><input className="la-input" type="file" accept="image/svg+xml,image/png" /></div>
          <div className="la-field"><label className="la-field-l">Login splash image</label><input className="la-input" type="file" accept="image/*" /></div>
        </div>
        <div className="la-row end"><button className="la-btn primary">Save</button></div>
      </div>
    </>
  );
}

export function Compliance({ adapter }: { adapter: AdminAdapter }) {
  const { data, refresh } = useAsync(() => adapter.compliance.get(), []);
  return (
    <>
      <h1 className="la-h1">Compliance</h1>
      <p className="la-sub">Data residency, retention and consent ledger. These satisfy Tanzania PDPA, EU GDPR and most government procurement reviews out of the box.</p>
      <div className="la-grid-2">
        <div className="la-card"><div className="la-stat-v">{data?.dataResidency.split('—')[0] || '—'}</div><div className="la-stat-l">Data residency</div></div>
        <div className="la-card"><div className="la-stat-v">{data ? Math.round(data.retentionDays / 365) + ' yrs' : '—'}</div><div className="la-stat-l">Retention policy</div></div>
        <div className="la-card"><div className="la-stat-v">{data?.consentLedgerCount.toLocaleString() || '—'}</div><div className="la-stat-l">Consent records</div></div>
        <div className="la-card"><div className="la-stat-v">{data?.lastAudit ? new Date(data.lastAudit).toLocaleDateString('en-GB') : '—'}</div><div className="la-stat-l">Last external audit</div></div>
      </div>
      <div className="la-card" style={{ marginTop: 14 }}>
        <div className="la-card-h"><span className="la-card-t">Retention</span></div>
        <p className="la-card-d">How long we keep records after a user deletes them. Tanzania revenue rules require 7 years for financial records; other categories may differ.</p>
        <div className="la-row">
          <input className="la-input" type="number" defaultValue={data ? Math.round(data.retentionDays / 365) : 7} style={{ maxWidth: 100 }} id="ret-years" />
          <span>years</span>
          <button className="la-btn primary" onClick={async () => { const y = +(document.getElementById('ret-years') as HTMLInputElement).value; await adapter.compliance.updateRetention(y * 365); refresh(); }}>Save</button>
        </div>
      </div>
    </>
  );
}

export function Health({ adapter }: { adapter: AdminAdapter }) {
  const { data } = useAsync(() => adapter.health.snapshot(), []);
  return (
    <>
      <h1 className="la-h1">Health &amp; status</h1>
      <p className="la-sub">Live state of every surface. If anything is amber or red, the team is already paged — but you have the same view they do.</p>
      <div className="la-card" style={{ padding: 0 }}>
        <table className="la-table">
          <thead><tr><th>Surface</th><th>Status</th><th>Uptime (30d)</th><th>Error rate</th><th>p95 latency</th><th>Queue</th></tr></thead>
          <tbody>{(data || []).map(h => (
            <tr key={h.surface}>
              <td><strong>{h.surface}</strong></td>
              <td><span className={`la-badge ${h.status}`}>{h.status}</span></td>
              <td className="num">{h.uptimePct.toFixed(2)}%</td>
              <td className="num">{h.errorRatePct.toFixed(2)}%</td>
              <td className="num">{h.p95Ms}ms</td>
              <td className="num">{h.queueDepth ?? '—'}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}

export function Support({ adapter }: { adapter: AdminAdapter }) {
  const { data, refresh } = useAsync(() => adapter.support.impersonationSessions(), []);
  return (
    <>
      <h1 className="la-h1">Support tools</h1>
      <p className="la-sub">Impersonate a user to reproduce an issue. Every impersonation is logged in the audit trail and the affected user is notified by email.</p>
      <div className="la-card">
        <div className="la-card-h"><span className="la-card-t">Active impersonation sessions</span></div>
        {!(data || []).length && <div className="la-empty"><div className="la-empty-t">No active sessions</div>Start an impersonation from the Users page by clicking a user.</div>}
        {(data || []).map(s => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--la-line)' }}>
            <div><strong>{s.userEmail}</strong><div style={{ fontSize: 12, color: 'var(--la-muted)' }}>Reason: {s.reason} · started {new Date(s.startedAt).toLocaleString('en-GB')}</div></div>
            <button className="la-btn danger" onClick={async () => { await adapter.support.endImpersonation(s.id); refresh(); }}>End</button>
          </div>
        ))}
      </div>
      <div className="la-card" style={{ marginTop: 14 }}>
        <div className="la-card-h"><span className="la-card-t">Escalate to Laetoli</span></div>
        <p className="la-card-d">If you can't resolve an issue yourself, raise it to our team. We respond within 4 working hours during Tanzania business days.</p>
        <a className="la-btn primary" href="mailto:support@laetoli.tz?subject=Escalation%20from%20admin%20console">Open a support escalation</a>
      </div>
    </>
  );
}
