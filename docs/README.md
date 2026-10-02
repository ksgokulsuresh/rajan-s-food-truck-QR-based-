# Rajan’s Food Truck platform implementation and handover

**Revision note:** The customer/token/WhatsApp correction revision supersedes the initial limitations and workflow descriptions below where they conflict. Read [Required corrections implementation](REQUIRED_CORRECTIONS.md) for the current payment, token, encrypted contact, notification and order-history implementation and remaining external setup requirements.

This implementation contains a private customer ordering website and protected team operations for Siddhartha Layout, Vijayanagar 2nd Stage, Bannimantap and Kuvempunagar. The supplied 66 dishes, variants and add-ons are transcribed from the six menu images. The supplied grill photo and logo are used, with original menus available in the customer interface. Pure veg and non-veg are identified by both text and green/red marks. Drinks have their own classification.

## What is implemented

- A responsive menu, category and dietary filters, search, item customization, cart and canonical server-side price calculation.
- Four configurable outlets, opening and closing times in IST, temporary closure, global menu overrides and per-outlet pricing/availability overrides.
- Server-side order creation with per-customer idempotency and an outlet revision guard. Browser prices and totals are ignored.
- Pickup ordering without table sessions. Kuvempunagar secure table QR resolution and shared dining sessions, additional orders, assistance, table bill requests and bill review.
- Canonical order status tracking, visible ready notifications and browser notifications while the page is open. Ready alerts interrupt the optional 30-second tap game.
- Fast KDS, staff request lifecycle, cash verification by authorized cashiers, digital receipts and exact outlet review links after verified payment.
- Pickup verification requires a valid next state, successful payment and the customer's six-digit pickup code.
- Owner overview with real revenue, order counts, average paid order, popular dishes, preparation time, active sessions and requests. Date and outlet filters apply.
- Team roles and explicit assigned outlets, checked on backend actions. Sign-in is supplied by Sites; successful sign-in alone does not grant staff access.
- One-time owner setup protected by a hosted secret; no first-visitor owner claim. The setup transaction can only succeed once.
- Opaque 256-bit public QR tokens, downloads, print-ready PNGs, ZIP downloads, table labels, replacement/revocation and audits. QR downloads never mutate tokens.
- Durable D1 orders, sessions, requests, role assignments, configuration, audit logs, feedback, payments and a retained POS queue.

## Architecture

```mermaid
flowchart TD
  C[Customer menu and table QR] --> A[Canonical API]
  T[Team operations] --> R[Server authorization]
  R --> A
  A --> D[D1 records and audit]
  A --> K[Kitchen and service queues]
  K --> N[In-page order alerts]
  D --> P[POS queue and adapter boundary]
  P --> X[Petpooja approval pending]
```

The schema source is `db/schema.ts`. Generated Drizzle migrations are in `drizzle/`. The request API is specified in `docs/openapi.json`. The menu is in `lib/menu.ts`; official profile links are seeded from `lib/profiles.json` into editable database configuration. Currency is INR.

## Production readiness limitations

This is an operational foundation, not the entire production acceptance scope of the attached V1.1 specification. The following remain unimplemented or require external setup:

1. Online payment gateway, signed provider webhooks, refunds and payment failure/retry flows. The only enabled verification method is authenticated cashier cash confirmation. There is no frontend action that marks an online payment successful.
2. Official Petpooja integration: commercial approval, official API documentation, credentials, outlet mapping and sandbox acceptance are still required. `lib/pos.ts` defines a capability-negative adapter boundary. Orders remain in the canonical database and POS queue. No undocumented POS calls or automatic retries are performed.
3. Background push, SMS/WhatsApp notifications and notification retry delivery workers. Polling and notifications currently require the customer page to remain open.
4. Full SaaS tenancy, configurable plans with enforced feature/usage limits, subscription billing and a complete Super Admin experience. A subscription record and protected update boundary are present; no automated billing or suspension is claimed.
5. Menu creation/deletion, new category management, file uploads, allergen/spice metadata verified by the client, item-specific operating schedules and independently editable variant prices. The supplied catalogue supports base price/availability overrides and existing variants/add-ons.
6. Advanced analytics such as peak-hour charts, occupancy percentages against configured capacity, exports, cohort comparisons, cancellation/refund analytics and a complete monitoring/backup system.
7. The rest of the requested games, installable PWA/offline experience and completed external integration end-to-end tests.
8. Complete production deployment/load/security review, accessibility browser review and business sign-off. No browser or WebMCP runtime QA was authorized for this run; tests below cover application logic and API behavior in an isolated SQL harness.
9. Bannimantap's official Google review URL must be supplied by the owner. It remains blank and no substitute outlet link is shown.

## Owner and launch setup

The new Site remains private to its creator. Open `/operations`, sign in, and enter the one-time owner setup code provided with the handoff. This grants the signed-in account the Owner role and permanently locks initial setup. Keep the code confidential until used. Authorized staff are added by email; only assigned outlet data is returned.

All outlets initially have `ordering_enabled=false`. Confirm menu prices, current locations, tax/service rates, operating hours and staffing before enabling actual cash-at-counter orders in Locations. Initial tax and service rates are zero and are explicitly editable; these values are not tax advice. Do not activate an outlet before confirming its required business configuration.

Set the public audience through Sites only after the user explicitly requests it. With the initial private audience, customers and team members other than the creator cannot access the deployed Site yet. Public QR printouts are for launch after the sharing policy is changed and the owner approves business readiness.

## Runtime and deployment

- Worker runtime: Cloudflare-compatible Vinext/React, D1 logical binding `DB`.
- Required hosted secret: `OWNER_SETUP_CODE`, used only for initial role authorization.
- `.env.example` documents the runtime key. Never commit real secrets.
- `.openai/hosting.json` contains the Site identity and logical binding only.
- Install and build using the Sites scripts; preserve the pnpm lockfile.
- Before deployment, generate migrations and inspect SQL. Migrations are schema-only. Applied migration files and metadata must never be rewritten.
- Commit and push exact source, package the successful output with the Sites helper, save that archive-backed version, then deploy it and verify terminal status.
- Temporary closure blocks new orders while preserving all existing orders. Existing order outlet context is retained even if the current location name changes.
- For a serious issue, disable ordering at affected outlets and keep the customer menu available. Restore a previously known-good Site source/version as appropriate; do not roll back D1 schema by deleting applied migrations or deleting historical business data.
- Establish platform-appropriate D1 backups and test a recovery runbook before accepting production traffic. The application does not claim to provision backups automatically.

## Validation

Run `node --experimental-strip-types --test tests/domain.test.ts tests/api.test.mjs` and `node node_modules/typescript/bin/tsc --noEmit`.

The API test uses the exact API source bundled with a test-only D1-compatible SQLite harness; test identities and data never enter the hosted database. It exercises unauthorized access, owner setup, closures, canonical prices, idempotency, cross-customer data isolation, cross-outlet authorization, payment verification, pickup codes, review gating, location-specific reviews, separate QR modes, shared dine-in sessions, assistance deduplication and QR revocation. Domain tests cover invalid prices/variants/add-ons, sold-out items, roles and order state transitions.

These tests do not certify live payment or POS integrations, browser rendering, hosted header propagation or real-world operational readiness.
