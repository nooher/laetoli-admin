/* Reference implementation of AdminAdapter backed by in-memory data.
 *
 * Host products override individual methods to hit their own backend; the
 * fields they don't override remain demoable, so screens are never blank
 * during integration. */

import type { AdminAdapter, Tenant, AdminUser, AdminRole, Permission, AuditEntry, BillingState, ApiKey, Broadcast, ExportJob, BrandingConfig, ComplianceState, HealthMetric, ImpersonationSession } from './types';

const now = () => new Date().toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86400_000).toISOString();
const id = () => Math.random().toString(36).slice(2, 11);

const TENANTS: Tenant[] = [
  { id: 'tn_dse', name: 'Dar es Salaam Stock Exchange', plan: 'government', status: 'active', primaryContactEmail: 'admin@dse.co.tz', region: 'Dar es Salaam', createdAt: daysAgo(180), seats: 60, seatsUsed: 47 },
  { id: 'tn_brela', name: 'BRELA', plan: 'government', status: 'active', primaryContactEmail: 'admin@brela.go.tz', region: 'Dar es Salaam', createdAt: daysAgo(365), seats: 120, seatsUsed: 98 },
  { id: 'tn_cosota', name: 'COSOTA', plan: 'government', status: 'active', primaryContactEmail: 'admin@cosota.go.tz', region: 'Dar es Salaam', createdAt: daysAgo(400), seats: 40, seatsUsed: 31 },
  { id: 'tn_wcb', name: 'WCB Wasafi', plan: 'pro', status: 'active', primaryContactEmail: 'admin@wcbwasafi.com', region: 'Dar es Salaam', createdAt: daysAgo(60), seats: 12, seatsUsed: 8 },
];

const USERS: AdminUser[] = [
  { id: 'u_1', tenantId: 'tn_brela', email: 'mwajuma.lyimo@brela.go.tz', displayName: 'Mwajuma Lyimo', role: 'Examiner', status: 'active', mfaEnabled: true, lastActiveAt: daysAgo(0), createdAt: daysAgo(120) },
  { id: 'u_2', tenantId: 'tn_brela', email: 'said.kimwaga@brela.go.tz', displayName: 'Said Kimwaga', role: 'Senior Examiner', status: 'active', mfaEnabled: true, lastActiveAt: daysAgo(1), createdAt: daysAgo(200) },
  { id: 'u_3', tenantId: 'tn_cosota', email: 'fatma.ally@cosota.go.tz', displayName: 'Fatma Ally', role: 'Registrar', status: 'active', mfaEnabled: false, lastActiveAt: daysAgo(3), createdAt: daysAgo(95) },
  { id: 'u_4', tenantId: 'tn_wcb', email: 'studio@wcbwasafi.com', displayName: 'WCB Studio', role: 'Rights Manager', status: 'active', mfaEnabled: true, lastActiveAt: daysAgo(0), createdAt: daysAgo(40) },
  { id: 'u_5', tenantId: 'tn_dse', email: 'pending@dse.co.tz', displayName: 'Pending Invite', role: 'Analyst', status: 'invited', mfaEnabled: false, createdAt: daysAgo(2) },
];

const ROLES: AdminRole[] = [
  { id: 'r_admin', name: 'Tenant Admin', description: 'Full control of this tenant', permissions: ['*'], builtin: true, memberCount: 8 },
  { id: 'r_examiner', name: 'Examiner', description: 'Review and act on applications', permissions: ['app.view', 'app.update', 'app.decide'], builtin: true, memberCount: 24 },
  { id: 'r_registrar', name: 'Registrar', description: 'Approve filings and issue certificates', permissions: ['app.view', 'app.decide', 'cert.issue'], builtin: true, memberCount: 6 },
  { id: 'r_analyst', name: 'Analyst', description: 'Read-only access to reports', permissions: ['report.view'], builtin: true, memberCount: 12 },
];

const PERMS: Permission[] = [
  { key: 'app.view',    resource: 'Application',  action: 'view',   description: 'View applications' },
  { key: 'app.create',  resource: 'Application',  action: 'create', description: 'File new applications' },
  { key: 'app.update',  resource: 'Application',  action: 'update', description: 'Edit application content' },
  { key: 'app.decide',  resource: 'Application',  action: 'admin',  description: 'Approve or reject applications' },
  { key: 'cert.issue',  resource: 'Certificate',  action: 'create', description: 'Issue signed certificates' },
  { key: 'user.invite', resource: 'User',         action: 'create', description: 'Invite new users' },
  { key: 'user.manage', resource: 'User',         action: 'admin',  description: 'Suspend, reset MFA, end sessions' },
  { key: 'report.view', resource: 'Report',       action: 'view',   description: 'View reports and dashboards' },
  { key: 'report.export', resource: 'Report',     action: 'create', description: 'Export reports' },
  { key: 'audit.view',  resource: 'Audit log',    action: 'view',   description: 'View audit trail' },
];

const AUDIT: AuditEntry[] = [
  { id: 'a_1', at: daysAgo(0),  actorId: 'u_2', actorName: 'Said Kimwaga',  action: 'application.approve', resourceType: 'Application', resourceId: 'AP-2026-00831', outcome: 'success' },
  { id: 'a_2', at: daysAgo(0),  actorId: 'u_1', actorName: 'Mwajuma Lyimo', action: 'user.invite',         resourceType: 'User',        resourceId: 'u_5', outcome: 'success' },
  { id: 'a_3', at: daysAgo(1),  actorId: 'u_3', actorName: 'Fatma Ally',    action: 'certificate.issue',   resourceType: 'Certificate', resourceId: 'CERT-7723',   outcome: 'success' },
  { id: 'a_4', at: daysAgo(1),  actorId: 'u_4', actorName: 'WCB Studio',    action: 'work.register',       resourceType: 'Work',        resourceId: 'WK-1102',     outcome: 'success' },
  { id: 'a_5', at: daysAgo(2),  actorId: 'u_2', actorName: 'Said Kimwaga',  action: 'login',               resourceType: 'Session',     resourceId: 's_99',        outcome: 'denied', ip: '41.220.30.12' },
];

const API_KEYS: ApiKey[] = [
  { id: 'k_1', label: 'BRELA → IRMP search', prefix: 'lk_live_irmp_92', scopes: ['search.read'], createdAt: daysAgo(60), lastUsedAt: daysAgo(0), createdBy: 'Mwajuma Lyimo' },
  { id: 'k_2', label: 'COSOTA royalty webhook', prefix: 'lk_live_irmp_47', scopes: ['payouts.read', 'plays.read'], createdAt: daysAgo(20), lastUsedAt: daysAgo(1), createdBy: 'Fatma Ally' },
];

const BROADCASTS: Broadcast[] = [
  { id: 'b_1', title: 'Scheduled maintenance — 26 Jun 02:00 EAT', body: 'IRMP will be unavailable for 20 minutes.', audience: 'all', sentAt: daysAgo(2), status: 'sent' },
];

const HEALTH: HealthMetric[] = [
  { surface: 'Web app',          uptimePct: 99.98, errorRatePct: 0.02, p95Ms: 180, status: 'green' },
  { surface: 'Public verify API', uptimePct: 99.95, errorRatePct: 0.04, p95Ms: 220, status: 'green' },
  { surface: 'Msikia play-report', uptimePct: 99.81, errorRatePct: 0.18, p95Ms: 340, queueDepth: 12, status: 'amber' },
  { surface: 'Edge functions',   uptimePct: 99.99, errorRatePct: 0.01, p95Ms: 95,  status: 'green' },
];

export function createDemoAdapter(product: { key: string; name: string; logo?: string }): AdminAdapter {
  return {
    product,
    tenants: {
      list: async () => TENANTS,
      create: async (input) => { const t: Tenant = { id: 'tn_' + id(), name: input.name || 'New tenant', plan: input.plan || 'trial', status: 'active', primaryContactEmail: input.primaryContactEmail || '', createdAt: now(), seats: input.seats || 5, seatsUsed: 0 }; TENANTS.push(t); return t; },
      update: async (tid, patch) => { const t = TENANTS.find(x => x.id === tid)!; Object.assign(t, patch); return t; },
      suspend: async (tid) => { const t = TENANTS.find(x => x.id === tid); if (t) t.status = 'suspended'; },
      archive: async (tid) => { const t = TENANTS.find(x => x.id === tid); if (t) t.status = 'archived'; },
    },
    users: {
      list: async (opts) => USERS.filter(u => !opts?.tenantId || u.tenantId === opts.tenantId).filter(u => !opts?.q || u.email.includes(opts.q) || u.displayName.toLowerCase().includes(opts.q.toLowerCase())),
      invite: async (input) => { const u: AdminUser = { id: 'u_' + id(), tenantId: input.tenantId, email: input.email, displayName: input.email.split('@')[0], role: input.role, status: 'invited', mfaEnabled: false, createdAt: now() }; USERS.push(u); return u; },
      update: async (uid, patch) => { const u = USERS.find(x => x.id === uid)!; Object.assign(u, patch); return u; },
      suspend: async (uid) => { const u = USERS.find(x => x.id === uid); if (u) u.status = 'suspended'; },
      resetMfa: async (uid) => { const u = USERS.find(x => x.id === uid); if (u) u.mfaEnabled = false; },
      signOutAllSessions: async () => { /* no-op in demo */ },
    },
    roles: {
      list: async () => ROLES,
      permissions: async () => PERMS,
      create: async (input) => { const r: AdminRole = { id: 'r_' + id(), name: input.name, description: input.description, permissions: input.permissions, builtin: false, memberCount: 0 }; ROLES.push(r); return r; },
      update: async (rid, patch) => { const r = ROLES.find(x => x.id === rid)!; Object.assign(r, patch); return r; },
      delete: async (rid) => { const i = ROLES.findIndex(x => x.id === rid); if (i >= 0 && !ROLES[i].builtin) ROLES.splice(i, 1); },
    },
    audit: {
      list: async (opts) => AUDIT.slice(0, opts?.limit ?? 100),
      export: async () => ({ url: 'data:text/csv;base64,YXVkaXQK' }),
    },
    billing: {
      get: async (): Promise<BillingState> => ({
        plan: 'government', status: 'active', renewsAt: daysAgo(-365), amountTzs: 0, seats: 60,
        usageMeters: [
          { key: 'apps', label: 'Applications filed', used: 1247, included: 100000, unit: 'apps' },
          { key: 'api',  label: 'API calls',          used: 482_103, included: 5_000_000, unit: 'calls' },
          { key: 'storage', label: 'Storage',         used: 18, included: 500, unit: 'GB' },
        ],
      }),
      invoices: async () => [
        { id: 'INV-2026-006', date: daysAgo(20), amountTzs: 0, status: 'paid (gov grant)' },
        { id: 'INV-2026-005', date: daysAgo(50), amountTzs: 0, status: 'paid (gov grant)' },
      ],
    },
    apiKeys: {
      list: async () => API_KEYS,
      issue: async (input) => { const key: ApiKey = { id: 'k_' + id(), label: input.label, prefix: 'lk_live_' + product.key.toLowerCase().slice(0,4) + '_' + id().slice(0,2), scopes: input.scopes, createdAt: now(), createdBy: 'You', expiresAt: input.expiresAt }; API_KEYS.push(key); return { key, secret: 'lk_secret_' + id() + id() }; },
      rotate: async (kid) => { const k = API_KEYS.find(x => x.id === kid)!; k.lastUsedAt = undefined; return { key: k, secret: 'lk_secret_' + id() + id() }; },
      revoke: async (kid) => { const i = API_KEYS.findIndex(x => x.id === kid); if (i >= 0) API_KEYS.splice(i, 1); },
    },
    broadcasts: {
      list: async () => BROADCASTS,
      send: async (input) => { const b: Broadcast = { id: 'b_' + id(), title: input.title || '', body: input.body || '', audience: input.audience || 'all', tenantId: input.tenantId, scheduledFor: input.scheduledFor, sentAt: input.scheduledFor ? undefined : now(), status: input.scheduledFor ? 'scheduled' : 'sent' }; BROADCASTS.unshift(b); return b; },
      cancel: async (bid) => { const b = BROADCASTS.find(x => x.id === bid); if (b) b.status = 'draft'; },
    },
    exports: {
      list: async (): Promise<ExportJob[]> => [{ id: 'ex_1', kind: 'audit-full-history', requestedAt: daysAgo(1), requestedBy: 'Mwajuma Lyimo', status: 'ready', downloadUrl: '#', bytes: 4_200_000 }],
      request: async (kind): Promise<ExportJob> => ({ id: 'ex_' + id(), kind, requestedAt: now(), requestedBy: 'You', status: 'queued' }),
    },
    branding: {
      get: async (): Promise<BrandingConfig> => ({ tenantId: 'tn_brela', primaryColor: '#1a7c3a', customDomain: 'haki.brela.go.tz' }),
      update: async (tid, patch): Promise<BrandingConfig> => ({ tenantId: tid || 'tn_brela', primaryColor: '#1a7c3a', ...patch }),
    },
    compliance: {
      get: async (): Promise<ComplianceState> => ({ dataResidency: 'Tanzania — TIB Dar es Salaam DC', retentionDays: 2555, consentLedgerCount: 8_412, lastAudit: daysAgo(40), dpoEmail: 'dpo@laetoli.tz' }),
      updateRetention: async (days): Promise<ComplianceState> => ({ dataResidency: 'Tanzania — TIB Dar es Salaam DC', retentionDays: days, consentLedgerCount: 8_412, lastAudit: daysAgo(40), dpoEmail: 'dpo@laetoli.tz' }),
    },
    health: {
      snapshot: async () => HEALTH,
    },
    support: {
      impersonationSessions: async (): Promise<ImpersonationSession[]> => [],
      startImpersonation: async (input) => ({ id: 'i_' + id(), userId: input.userId, userEmail: '—', startedAt: now(), reason: input.reason, expiresAt: new Date(Date.now() + 30 * 60_000).toISOString() }),
      endImpersonation: async () => { /* no-op */ },
    },
  };
}
