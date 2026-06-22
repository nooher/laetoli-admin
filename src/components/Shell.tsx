import { useEffect, useState, type ReactNode } from 'react';
import type { AdminAdapter } from '../lib/types';

export type ModuleKey =
  | 'overview' | 'tenants' | 'users' | 'roles' | 'audit'
  | 'billing' | 'api-keys' | 'broadcasts' | 'exports'
  | 'branding' | 'compliance' | 'health' | 'support';

export interface ModuleDef { key: ModuleKey; label: string; description: string; icon: ReactNode; section: 'core' | 'config' | 'ops'; }

export const MODULES: ModuleDef[] = [
  { key: 'overview',   section: 'core', label: 'Overview',          description: 'Top-line state of the platform — who is using it, what is happening, what needs attention now.', icon: '◐' },
  { key: 'tenants',    section: 'core', label: 'Tenants',           description: 'The organisations that use this product. Create, suspend, archive; manage plans and seats.', icon: '⊞' },
  { key: 'users',      section: 'core', label: 'Users',             description: 'Everyone with access — invite new people, change roles, reset MFA, end sessions.', icon: '◉' },
  { key: 'roles',      section: 'core', label: 'Roles & permissions', description: 'Define what each role can see and do. Built-in roles plus a custom role builder.', icon: '⊕' },
  { key: 'audit',      section: 'core', label: 'Audit log',         description: 'Immutable record of every change. Exportable as signed CSV/PDF for compliance.', icon: '≡' },
  { key: 'billing',    section: 'config', label: 'Billing & plan',  description: 'Subscription tier, seat count, usage meters, invoices, and payment method.', icon: '◆' },
  { key: 'api-keys',   section: 'config', label: 'API keys',        description: 'Programmatic access — issue, scope, rotate, and revoke keys per integration.', icon: '◇' },
  { key: 'broadcasts', section: 'config', label: 'Broadcasts',      description: 'In-product messages to users — maintenance notices, releases, policy changes.', icon: '◈' },
  { key: 'exports',    section: 'config', label: 'Data export',     description: 'Bulk export and scheduled exports. GDPR-style "give me everything" requests.', icon: '⇣' },
  { key: 'branding',   section: 'config', label: 'Branding',        description: 'Per-tenant logo, primary colour, login splash, and custom domain.', icon: '◌' },
  { key: 'compliance', section: 'ops', label: 'Compliance',         description: 'Data residency, retention policy, consent ledger, DPO contact.', icon: '✓' },
  { key: 'health',     section: 'ops', label: 'Health & status',    description: 'Uptime, error rates, p95 latency and queue depth per surface.', icon: '◎' },
  { key: 'support',    section: 'ops', label: 'Support tools',      description: 'Impersonate a user (always audited), shadow a session, escalate to Laetoli.', icon: '✦' },
];

interface ShellProps {
  adapter: AdminAdapter;
  activeKey: ModuleKey;
  onNavigate: (k: ModuleKey) => void;
  children: ReactNode;
}

export function Shell({ adapter, activeKey, onNavigate, children }: ShellProps) {
  return (
    <div className="la-admin">
      <aside className="la-sidebar">
        <div className="la-side-brand">
          <span className="dot">{adapter.product.name.slice(0, 1)}</span>
          <div>
            <div className="name">{adapter.product.name}</div>
            <div className="sub">Admin · Laetoli</div>
          </div>
        </div>
        <h2>Core</h2>
        <nav className="la-nav">
          {MODULES.filter(m => m.section === 'core').map(m => (
            <button key={m.key} className={`la-nav-item${activeKey === m.key ? ' on' : ''}`} onClick={() => onNavigate(m.key)}>
              <span className="la-nav-ic">{m.icon}</span>{m.label}
            </button>
          ))}
        </nav>
        <h2>Configuration</h2>
        <nav className="la-nav">
          {MODULES.filter(m => m.section === 'config').map(m => (
            <button key={m.key} className={`la-nav-item${activeKey === m.key ? ' on' : ''}`} onClick={() => onNavigate(m.key)}>
              <span className="la-nav-ic">{m.icon}</span>{m.label}
            </button>
          ))}
        </nav>
        <h2>Operations</h2>
        <nav className="la-nav">
          {MODULES.filter(m => m.section === 'ops').map(m => (
            <button key={m.key} className={`la-nav-item${activeKey === m.key ? ' on' : ''}`} onClick={() => onNavigate(m.key)}>
              <span className="la-nav-ic">{m.icon}</span>{m.label}
            </button>
          ))}
        </nav>
      </aside>
      <main className="la-main">{children}</main>
    </div>
  );
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fn().then((d) => mounted && setData(d)).catch((e) => mounted && setErr(e)).finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { data, err, loading, refresh: () => fn().then(setData).catch(setErr) };
}
