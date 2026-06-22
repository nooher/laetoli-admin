/* @laetoli/admin — public entry.
 *
 * Mount in any host product:
 *
 *   import { AdminApp, createDemoAdapter } from '@laetoli/admin'
 *   import '@laetoli/admin/styles.css'
 *
 *   const adapter = createDemoAdapter({ key: 'IRMP', name: 'IRMP' })
 *   <Route path="/admin/v2/*" element={<AdminApp adapter={adapter} />} />
 *
 * For production, replace createDemoAdapter with one that hits your backend
 * (Supabase, REST API, GraphQL — whatever). The shape is documented in
 * AdminAdapter (./lib/types.ts).
 */

import { useState } from 'react';
import { Shell, MODULES, type ModuleKey } from './components/Shell';
import { Overview } from './modules/Overview';
import { Tenants } from './modules/Tenants';
import { Users } from './modules/Users';
import { Roles } from './modules/Roles';
import { Audit } from './modules/Audit';
import { Billing } from './modules/Billing';
import { ApiKeys } from './modules/ApiKeys';
import { Broadcasts } from './modules/Broadcasts';
import { Exports, Branding, Compliance, Health, Support } from './modules/Misc';
import type { AdminAdapter } from './lib/types';

export type { AdminAdapter, Tenant, AdminUser, AdminRole, Permission, AuditEntry, BillingState, ApiKey, Broadcast, ExportJob, BrandingConfig, ComplianceState, HealthMetric, ImpersonationSession } from './lib/types';
export { createDemoAdapter } from './lib/demo-adapter';
export { MODULES } from './components/Shell';

export function AdminApp({ adapter, initial = 'overview' }: { adapter: AdminAdapter; initial?: ModuleKey }) {
  const [active, setActive] = useState<ModuleKey>(initial);
  return (
    <Shell adapter={adapter} activeKey={active} onNavigate={setActive}>
      {active === 'overview'   && <Overview adapter={adapter} />}
      {active === 'tenants'    && <Tenants adapter={adapter} />}
      {active === 'users'      && <Users adapter={adapter} />}
      {active === 'roles'      && <Roles adapter={adapter} />}
      {active === 'audit'      && <Audit adapter={adapter} />}
      {active === 'billing'    && <Billing adapter={adapter} />}
      {active === 'api-keys'   && <ApiKeys adapter={adapter} />}
      {active === 'broadcasts' && <Broadcasts adapter={adapter} />}
      {active === 'exports'    && <Exports adapter={adapter} />}
      {active === 'branding'   && <Branding adapter={adapter} />}
      {active === 'compliance' && <Compliance adapter={adapter} />}
      {active === 'health'     && <Health adapter={adapter} />}
      {active === 'support'    && <Support adapter={adapter} />}
    </Shell>
  );
}
