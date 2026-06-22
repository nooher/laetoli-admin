/* @laetoli/admin — public type contracts.
 *
 * Every host product (IRMP, THOS, TABHOS, TISEZA, TANROADS, Kasuku, Kasuku+)
 * supplies an AdminAdapter that implements the data calls. The shell + module
 * UIs are identical across products; only the adapter changes. */

export type AdminID = string;
export type ISO = string;

export interface Tenant {
  id: AdminID;
  name: string;
  plan: 'trial' | 'standard' | 'pro' | 'enterprise' | 'government';
  status: 'active' | 'suspended' | 'archived';
  primaryContactEmail: string;
  region?: string;
  createdAt: ISO;
  seats: number;
  seatsUsed: number;
}

export interface AdminUser {
  id: AdminID;
  tenantId?: AdminID;
  email: string;
  displayName: string;
  role: string;
  status: 'invited' | 'active' | 'suspended';
  mfaEnabled: boolean;
  lastActiveAt?: ISO;
  createdAt: ISO;
}

export interface AdminRole {
  id: AdminID;
  name: string;
  description: string;
  permissions: string[];
  builtin: boolean;
  memberCount: number;
}

export interface Permission {
  key: string;
  resource: string;
  action: 'view' | 'create' | 'update' | 'delete' | 'admin';
  description: string;
}

export interface AuditEntry {
  id: AdminID;
  at: ISO;
  actorId: AdminID;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId: string;
  meta?: Record<string, unknown>;
  ip?: string;
  outcome: 'success' | 'denied' | 'error';
}

export interface BillingState {
  plan: Tenant['plan'];
  status: 'trial' | 'active' | 'past_due' | 'canceled';
  renewsAt?: ISO;
  amountTzs: number;
  seats: number;
  usageMeters: { key: string; label: string; used: number; included: number; unit: string }[];
}

export interface ApiKey {
  id: AdminID;
  label: string;
  prefix: string;
  scopes: string[];
  createdAt: ISO;
  lastUsedAt?: ISO;
  expiresAt?: ISO;
  createdBy: string;
}

export interface Broadcast {
  id: AdminID;
  title: string;
  body: string;
  audience: 'all' | 'admins' | 'tenant';
  tenantId?: AdminID;
  scheduledFor?: ISO;
  sentAt?: ISO;
  status: 'draft' | 'scheduled' | 'sent';
}

export interface ExportJob {
  id: AdminID;
  kind: string;
  requestedAt: ISO;
  requestedBy: string;
  status: 'queued' | 'running' | 'ready' | 'failed';
  downloadUrl?: string;
  bytes?: number;
}

export interface BrandingConfig {
  tenantId: AdminID;
  logoUrl?: string;
  primaryColor: string;
  loginSplash?: string;
  customDomain?: string;
}

export interface ComplianceState {
  dataResidency: string;
  retentionDays: number;
  consentLedgerCount: number;
  lastAudit?: ISO;
  dpoEmail?: string;
}

export interface HealthMetric {
  surface: string;
  uptimePct: number;
  errorRatePct: number;
  p95Ms: number;
  queueDepth?: number;
  status: 'green' | 'amber' | 'red';
}

export interface ImpersonationSession {
  id: AdminID;
  userId: AdminID;
  userEmail: string;
  startedAt: ISO;
  reason: string;
  expiresAt: ISO;
}

/* ── Adapter contract — host products implement this ─────────────── */
export interface AdminAdapter {
  product: { key: string; name: string; logo?: string };
  tenants: {
    list(): Promise<Tenant[]>;
    create(input: Partial<Tenant>): Promise<Tenant>;
    update(id: AdminID, patch: Partial<Tenant>): Promise<Tenant>;
    suspend(id: AdminID): Promise<void>;
    archive(id: AdminID): Promise<void>;
  };
  users: {
    list(opts?: { tenantId?: AdminID; q?: string }): Promise<AdminUser[]>;
    invite(input: { email: string; role: string; tenantId?: AdminID }): Promise<AdminUser>;
    update(id: AdminID, patch: Partial<AdminUser>): Promise<AdminUser>;
    suspend(id: AdminID): Promise<void>;
    resetMfa(id: AdminID): Promise<void>;
    signOutAllSessions(id: AdminID): Promise<void>;
  };
  roles: {
    list(): Promise<AdminRole[]>;
    permissions(): Promise<Permission[]>;
    create(input: { name: string; description: string; permissions: string[] }): Promise<AdminRole>;
    update(id: AdminID, patch: Partial<AdminRole>): Promise<AdminRole>;
    delete(id: AdminID): Promise<void>;
  };
  audit: {
    list(opts?: { since?: ISO; until?: ISO; actorId?: AdminID; action?: string; limit?: number }): Promise<AuditEntry[]>;
    export(opts?: { since?: ISO; until?: ISO }): Promise<{ url: string }>;
  };
  billing: {
    get(tenantId?: AdminID): Promise<BillingState>;
    invoices(tenantId?: AdminID): Promise<{ id: string; date: ISO; amountTzs: number; status: string; url?: string }[]>;
  };
  apiKeys: {
    list(): Promise<ApiKey[]>;
    issue(input: { label: string; scopes: string[]; expiresAt?: ISO }): Promise<{ key: ApiKey; secret: string }>;
    rotate(id: AdminID): Promise<{ key: ApiKey; secret: string }>;
    revoke(id: AdminID): Promise<void>;
  };
  broadcasts: {
    list(): Promise<Broadcast[]>;
    send(input: Partial<Broadcast>): Promise<Broadcast>;
    cancel(id: AdminID): Promise<void>;
  };
  exports: {
    list(): Promise<ExportJob[]>;
    request(kind: string): Promise<ExportJob>;
  };
  branding: {
    get(tenantId?: AdminID): Promise<BrandingConfig>;
    update(tenantId: AdminID | undefined, patch: Partial<BrandingConfig>): Promise<BrandingConfig>;
  };
  compliance: {
    get(): Promise<ComplianceState>;
    updateRetention(days: number): Promise<ComplianceState>;
  };
  health: {
    snapshot(): Promise<HealthMetric[]>;
  };
  support: {
    impersonationSessions(): Promise<ImpersonationSession[]>;
    startImpersonation(input: { userId: AdminID; reason: string }): Promise<ImpersonationSession>;
    endImpersonation(id: AdminID): Promise<void>;
  };
}
