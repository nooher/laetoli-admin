# @laetoli/admin

Canonical admin shell + 13-screen dashboard for every Laetoli product.
Same UX across IRMP, THOS, TABHOS, TISEZA, TANROADS, Kasuku and Kasuku+,
so your buyers learn it once and run their own tenant without confusion.

CargoLink-grade workflows, organic and intuitive — never a maze.

## Install

```bash
npm install github:nooher/laetoli-admin
```

## Use

```tsx
import { AdminApp, createDemoAdapter } from '@laetoli/admin'
import '@laetoli/admin/styles.css'
import { Route } from 'react-router-dom'

const adapter = createDemoAdapter({ key: 'IRMP', name: 'IRMP' })

<Route path="/admin/v2/*" element={<AdminApp adapter={adapter} />} />
```

That's it — 13 screens, all functional with demo data. Swap
`createDemoAdapter` for a real adapter when wiring up production data.

## Modules

| # | Module | What it does |
|---|---|---|
| 1 | Overview | Top-line state — who is using it, what is happening, what needs attention |
| 2 | Tenants | The organisations using this product — plan, status, seats, primary contact |
| 3 | Users | Invite, suspend, change roles, reset MFA, end sessions |
| 4 | Roles & permissions | Built-in roles + custom role builder, per-resource permission grid |
| 5 | Audit log | Immutable record of every state change, exportable as signed CSV/PDF |
| 6 | Billing & plan | Subscription, seats, usage meters, invoices |
| 7 | API keys | Issue, scope, rotate, revoke — secret shown once at issue time |
| 8 | Broadcasts | In-product messages and email blasts to users |
| 9 | Data export | Bulk exports including GDPR-style "give me everything" |
| 10 | Branding | Per-tenant logo, colour, login splash, custom domain |
| 11 | Compliance | Data residency, retention policy editor, consent ledger |
| 12 | Health & status | Uptime, error rate, p95 latency, queue depth per surface |
| 13 | Support tools | Impersonate (always audited), shadow session, escalate to Laetoli |

## Adapter

Each host product ships an adapter implementing
[`AdminAdapter`](src/lib/types.ts). The shell + module UIs are identical
across products; only the adapter changes.

```ts
import type { AdminAdapter } from '@laetoli/admin'
import { supabase } from './my-supabase-client'

export const adapter: AdminAdapter = {
  product: { key: 'IRMP', name: 'IRMP' },
  users: {
    list: async () => {
      const { data } = await supabase.from('app_users').select('*')
      return (data || []).map(toAdminUser)
    },
    invite: async ({ email, role }) => { /* ... */ },
    // ...
  },
  // ...
}
```

You only need to implement the modules you want backed by real data —
the rest fall back to demo data so the screens are never blank during
integration.

## Design principles

- **Organic.** Every screen answers "what can I do here, why does it matter, what happens if I click this" within 3 seconds.
- **No modal mazes.** Destructive actions get ONE confirm with the consequence spelled out — "This will sign 14 users out immediately. Continue?" — not "Are you sure?"
- **The buyer's admin should never need our doc.** Inline help on every form. Sensible defaults. Failure messages that name the fix.
- **Tanzania-first.** TSh formatting, EAT timestamps, PDPA-aware compliance defaults, 7-year retention as the financial-records default.

## Roadmap

- [ ] `@laetoli/admin/cli` — `npx laetoli-admin scaffold` to generate an adapter skeleton from a Supabase schema
- [ ] Realtime: subscribe to audit + health channels for live updates
- [ ] Multi-tenant impersonation (org-of-orgs)
- [ ] White-label: themed builds per Laetoli customer for resale

## License

Apache-2.0 · Laetoli (T) Ltd
Author: Dr. Ally A. Nooher, MD, MPS-HIT
