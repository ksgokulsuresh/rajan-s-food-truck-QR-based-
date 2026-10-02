# Rajan’s Food Truck — Developer / Project Owner Handover

Date: 14 September 2026. This guide is for the person maintaining and delivering the project. README_CLIENT.md is the business-facing guide.

## Delivered revision and scope

Source revision: `3ac9e9fe1dcd72f4c311de73952ffbdfcf5afad5` (published correction revision).

Live site: https://rajans-food-truck.rockspo890.chatgpt.site

This export contains every tracked file from that revision, including the lockfile, assets and generated SQL migrations. The two handover READMEs and `reference-files/` are additions to the export; they do not change the published site. `SOURCE_MANIFEST.json` records SHA-256 checksums for the original tracked source files.

Excluded: Git history, installed dependencies, generated build output, caches, local runtime databases, real environment files and credentials. The hosted D1 data, account access and provider configuration do not transfer with a ZIP. A database backup and secure account/credential handover are separate tasks.

## Architecture and source map

React 19 / TypeScript, Vinext with Vite, Cloudflare-compatible Worker execution, D1 SQLite and Drizzle migrations. This is not a static HTML site or an ordinary Node-only Next.js deployment. The declared package manager is pnpm 11.25.0; package.json declares Node >=22.13.0. Use a Node release compatible with the pinned toolchain and its SQLite/TypeScript test features.

| Path | Purpose |
| --- | --- |
| `app/customer.tsx` | Menu, cart, checkout, customer tracking and table flows |
| `app/order-presentation.tsx` | Token, progress and receipt components |
| `app/operations/operations.tsx` | Kitchen, staff, owner settings and operations |
| `app/operations/history.tsx` | Search/filter history and order detail |
| `app/api/platform/route.ts` | Main customer and authorized operations API |
| `app/api/hooks/razorpay/route.ts` | Signed payment/refund webhook handling |
| `app/api/hooks/whatsapp/route.ts` | WhatsApp webhook verification and delivery updates |
| `app/api/jobs/route.ts` | Bearer-protected retry processing |
| `lib/platform.ts`, `lib/policy.ts` | Persistence helpers, identity and authorization |
| `lib/payment-service.ts` | Verified payment, token assignment, POS processing |
| `lib/customer-data.ts` | Mobile validation, encryption and signatures |
| `lib/notifications.ts` | Durable notification jobs and provider dispatch |
| `lib/correction-actions.ts` | Correction-specific API actions and history |
| `lib/menu.ts` | Supplied catalogue and canonical quotation |
| `lib/outlet-defaults.json` | Initial editable outlet defaults |
| `db/schema.ts`, `drizzle/` | Schema and three ordered migrations |
| `public/` | Logo, food/menu images and favicon |
| `.env.example` | Configuration names with no real secrets |
| `.openai/hosting.json` | Existing Sites project identity and logical DB binding |
| `docs/REQUIRED_CORRECTIONS.md` | Detailed correction behavior and acceptance boundary |

`docs/README.md` contains historical initial-release limitations. Its correction note and `docs/REQUIRED_CORRECTIONS.md` supersede conflicting initial statements. `docs/openapi.json` is a starting API reference; check the actual route/action implementations for the added correction endpoints.

## Install, check and run

Extract the archive and enter `rajans-food-truck/`. Install the declared pnpm version in your development environment, then:

```bash
pnpm install --frozen-lockfile
node --experimental-strip-types --test tests/domain.test.ts tests/api.test.mjs
node node_modules/typescript/bin/tsc --noEmit
pnpm build
pnpm dev
```

The test harness uses an isolated in-memory SQLite database and mocked provider requests. It does not need or modify production data. All 9 tests, TypeScript checking and the production build passed at the published revision. This export was checked for file integrity; a new-machine setup is not certified by that result.

A clean checkout defaults to the portable execution profile. The normal portable development command uses port 5173. In ChatGPT Sites, use the installed Sites workflow to configure the execution profile, initialize local D1 state and run the managed preview. `scripts/install-pnpm.sh` has Linux-specific tooling requirements; ordinary pnpm installation is the portable starting point.

The menu/API requires a D1 `DB` binding and the SQL schema. An empty local database needs all migrations in filename order before the ordering API can run. `vite.config.ts` supplies the local binding configuration; `dist/server/wrangler.json` is generated for Worker builds. Local migration commands and persistence directories must target the same configuration/state as the chosen preview. Do not apply migrations to a different local database and assume the preview is initialized.

Provide local Worker runtime values through the environment mechanism supported by your Cloudflare/Vinext preview (for example an ignored `.dev.vars` file). `.env.example` is a template, not a populated configuration. Runtime access is through `cloudflare:workers` env, so a shell value or browser variable alone is not sufficient unless the preview binds it. Portable development includes mock authentication; this must never become a public production authentication mechanism.

## Runtime configuration

| Key | Purpose |
| --- | --- |
| `OWNER_SETUP_CODE` | One-time initial owner claim; preserve the current secret and existing owner records |
| `CUSTOMER_DATA_KEY` | Base64 32-byte AES-GCM encryption key for mobile data; retain across deployments |
| `JOBS_SECRET` | Bearer secret for POST `/api/jobs` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Payment provider order creation, verification and signed webhooks |
| `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_API_VERSION` | WhatsApp provider connection |
| `WHATSAPP_READY_TEMPLATE`, `WHATSAPP_FALLBACK_TEMPLATE`, `WHATSAPP_LANGUAGE` | Approved template names and language |
| `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN` | Signed status webhook and verification |
| `POS_ADAPTER_URL`, `POS_ADAPTER_TOKEN` | Approved HTTPS POS adapter |

At the last deployment check, only the three application secrets (owner setup, customer-data encryption and jobs) were configured. Payment, WhatsApp and POS credentials were absent. Their real values are not in this handover. Do not replace the production encryption key with a newly generated key: existing mobile records would become unreadable without a migration/re-encryption process.

For a NEW isolated environment only, generate independent random application secrets; never reuse test fixtures as real secrets. Keep all populated environment files out of source control.

## Ordering and authorization

All outlets were initially seeded with `ordering_enabled=false`. The checkout message about ordering being set up is controlled by this flag. Change it through authorized **Locations** settings after business configuration. Closure and hours also gate ordering. Online payment additionally requires provider credentials and the outlet’s online-payment switch. Petpooja availability does not gate customer ordering.

Production identity is supplied by Sites; backend roles and outlet checks grant business access. Preserve the trusted hosting boundary. If moving hosting providers, replace the authentication integration and ensure clients cannot supply trusted identity headers directly. Do not expose a raw Worker with spoofable identity headers.

Mobile numbers are normalized as Indian +91 numbers and encrypted at rest, with last-four masking. Full mobile access is restricted by role/outlet checks in the order timeline. Customer order access relies on the browser customer cookie; this is not a customer account or cross-device recovery system.

## Payment and token flow

An unpaid pickup order is canonical but cannot advance to Accepted. The server verifies a provider payment against its stored provider order, exact amount/currency and captured status, or verifies authorized cashier cash collection. Payment and token allocation use a database batch with uniqueness constraints. Order ID, human-readable order reference, customer token and collection PIN are distinct.

Default sequences are outlet-scoped, daily in Asia/Kolkata, starting at 1 with three-digit padding. Owner controls support global numbering and configurable reset/start/padding. Preserve old assignments and applied migrations. Dine-in uses table sessions and service; it does not receive pickup tokens.

Razorpay setup requires merchant credentials, capture configuration and `/api/hooks/razorpay` webhooks. The code does not treat frontend success as proof of payment. Uncertain provider-order creation is held for reconciliation rather than blindly creating another order. Review failed payments and refunds in provider acceptance tests; storing refund webhook information is not a complete refund initiation/admin workflow.

## WhatsApp and POS

The backend Ready transition enqueues an idempotent customer-ready event. Operational fallback is a different event, addressed to the configured restaurant outlet number. The initial fallback number is seeded from configuration and editable in Locations.

Approved template body parameters, in order:

- Ready: token, outlet name, order reference. Fixed wording must name Rajan’s Food Truck and give ready/counter collection instructions.
- Fallback: outlet, token/table, order reference, customer name, masked mobile, items, special instructions, total. Fixed wording identifies a paid fallback order and POS-unavailable reason.

Configure WhatsApp status/verification at `/api/hooks/whatsapp`. A provider-accepted send is Sent, not Delivered. Duplicate ready events are suppressed. HTTP 429 supports bounded retries; ambiguous sends become Delivery unknown and require provider reconciliation to avoid duplicates.

Configure a trusted scheduler to POST `/api/jobs` with `Authorization: Bearer <JOBS_SECRET>`. No scheduler was provisioned. Initial dispatch runs from backend events; open team pages also process bounded pending jobs. Without a scheduler, unattended retries are not guaranteed.

The POS adapter is a custom approved adapter boundary, not a direct official Petpooja implementation. It must accept the canonical order payload and idempotency key, map approved outlet identities and return `externalOrderId`. Obtain official access/documentation and implement/test that adapter separately. POS failure must retain canonical orders, payment, tokens and KDS access.

## Deployment and data

The supplied `.openai/hosting.json` points to the existing Site. Reuse it when maintaining that Site; creating an independent copy requires a newly registered identity. Do not accidentally deploy a customer copy over the original.

For the existing hosted Site, use Sites to configure runtime values, build, push the exact source, package successful Worker/assets/migration output, save a version, deploy with the existing audience and wait for terminal success. The installed Sites plugin provides hosting helpers; those plugin tools are not part of the application ZIP. The production archive is not the same as this source ZIP.

Changes to `db/schema.ts` require `pnpm db:generate`, SQL inspection and ordered deployment. Never edit already-applied migration history to simulate rollback. Preserve `CUSTOMER_DATA_KEY` and back up D1 independently. Source rollback does not reverse database changes safely.

Moving to another host requires equivalent Worker/D1 bindings, migrations, environment configuration, authenticated identity, assets, domains and provider webhooks. This handover does not claim one-click deployment on ordinary shared hosting.

## Acceptance and remaining work

The existing automated suite covers canonical pricing, permissions, customer/outlet isolation, secure QR context, pickup versus dine-in, simulated verified payment and token 42, POS outage fallback, separate customer-ready notification, duplicate prevention, encryption and history.

Before live launch, run provider sandbox then approved live acceptance, actual WhatsApp delivery/status tests, scheduled retry tests, browser/mobile accessibility and operational testing, load/security review and backup/recovery drills. Confirm public sharing and staff access separately. No public-access change is made by this export.

The original larger specification remains incomplete: full SaaS tenancy/subscription billing and enforcement, full catalogue CRUD/uploads and item schedules, advanced analytics/exports, complete monitoring/backups, offline/PWA behavior and the larger games scope. Bannimantap’s official review link needs the owner’s input. Use the supplied original specifications and corrections for formal scope acceptance; do not describe the whole V1 specification as completed.

---

## Detailed engineering runbook

### Access inventory and ownership

There is **no staff password database or restaurant password-reset endpoint**. `staff` stores email, role, assigned outlets, permissions and enabled state. `member()` requires both trusted authenticated user ID and email headers, then resolves the enabled staff row by lowercased email. `whoami` reports identity, role record and whether owner setup is initialized.

The recorded hosting owner at the prior handoff was `rockspo890@gmail.com`. Hosting ownership and the application `Owner` row are separate; inspect the authenticated operations header/authorized database rather than assuming the first is the second. The setup code was delivered privately in the original project conversation and is represented by the hosted `OWNER_SETUP_CODE` secret. No actual setup/API secret is copied into the portable ZIP. Staff need their own account sign-in, not that setup code.

Bootstrap requires authenticated identity, the exact configured secret and absence of `settings.owner_initialized`. One atomic batch writes the initialization marker, Owner record and audit entry. Rate limit: five bootstrap attempts per IP/minute. Changing `OWNER_SETUP_CODE` after initialization does not transfer ownership. The UI prevents editing Owner/Super Admin through saveStaff; there is no owner-transfer workflow. Any recovery must be a separately authorized, backed-up administrative operation, not deletion of initialization guards.

`saveStaff` accepts Manager, Kitchen, Cashier or Staff; requires at least one real outlet; optionally accepts QR_VIEW and QR_MANAGE; upserts by email. Changing email creates a different key, so disable the old record separately. It does not send invitation emails. Hosting audience access is a separate requirement.

### Local development, in order

1. Extract the ZIP, preserve `.openai/hosting.json` and the lockfile, and install the package manager declared in package.json.
2. Use a compatible Node runtime; confirm `node --version` and `pnpm --version`. The current tests use `node:sqlite` and TypeScript strip-types support.
3. Run `pnpm install --frozen-lockfile`; do not regenerate the lockfile merely to solve a missing local tool.
4. Generate secrets for a NEW LOCAL environment only. For example, `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"` produces a local encryption key; store it privately, not in the README. Use independently generated random values for the local owner setup and jobs secrets.
5. Populate the local Worker environment from `.env.example`. Check that env.DB and the application secrets reach the Worker, not the browser bundle. Provider variables can remain blank while testing the mocked API suite and cash flow.
6. Run the isolated tests and TypeScript check from the earlier section. These tests create an in-memory schema from all SQL migrations; they do not initialize the preview’s D1 database.
7. Build with `pnpm build`; locate the generated Worker config and migration output. Use the chosen preview’s D1 migration mechanism to apply all three migration files to its LOCAL DB binding and matching persistence location. Existing databases need only unapplied migrations; never execute all CREATE/ALTER statements again on an initialized database.
8. Run `pnpm dev`. A portable local run uses the vendored mock-auth flow on loopback only. Open its local sign-in route, then operations. The mock user is `seedy@sites.test`, ID `local_seedy`; it is a development identity, not a production staff account or password.
9. Complete local owner setup using the LOCAL secret. Enable one LOCAL outlet, place a test cash order, confirm payment, advance preparation and verify collection.
10. Use the browser address printed by the selected runtime. The application customer cookie is Secure; check cookie behavior when troubleshooting non-HTTPS/custom-host previews. Do not weaken production cookies as a workaround.
11. Test real providers in their sandbox only after configuring a reachable authenticated hosting boundary and provider webhook access. The source tests alone cannot validate provider-network delivery.

The export does not include a universally portable standalone D1 initialization command/config for every host. Managed Sites supplies the binding/migration workflow; a standalone host must configure its actual D1 resource and state paths. Do not use placeholder database IDs from vite.config.ts as production resource identifiers.

### Runtime and endpoint reference

| Endpoint | Method | Contract |
| --- | --- | --- |
| `/api/platform?view=menu&outlet=siddhartha` | GET | Public catalogue/settings and payment-availability flag |
| `/api/platform` | POST | JSON action dispatcher; customer cookie and/or trusted staff identity |
| `/api/hooks/razorpay` | POST | Raw-body HMAC in `x-razorpay-signature` |
| `/api/hooks/whatsapp` | GET | hub.mode, hub.verify_token, hub.challenge verification |
| `/api/hooks/whatsapp` | POST | Raw-body HMAC in `x-hub-signature-256` |
| `/api/jobs` | POST | Exact bearer match against JOBS_SECRET |
| `/m/{token}` | Page | Resolve an active opaque outlet/table QR |
| `/operations` | Page | Role-aware operations UI |
| `/admin/qr-management` | Page | Operations QR view; same authorization |

Platform POST checks Origin when present, limits request length to 50,000 characters and sends no-store responses. Customer cookie `rajan_customer` is a 64-character hex identifier with HttpOnly, Secure, SameSite=Lax and a 30-day Max-Age refreshed by POST responses. Common validation errors return 400; selected explicit access failures return 401/403; unrecognized action is 404. Do not rely exclusively on HTTP 403 to identify a role denial: `can()` errors currently flow through the generic validation error handler.

### Platform action and permission map

| Action(s) | Caller / core inputs | Result or effect |
| --- | --- | --- |
| whoami | Browser identity | Member, identity present, initialized |
| bootstrap | Signed-in initial owner; code | One-time owner initialization |
| quote | Customer; outlet, lines, optional session | Canonical quote; outlet must be open/enabled |
| createOrder | Customer; outlet, lines, name, mobile, idempotency, optional session | Canonical unpaid order; idempotency length 16–100 |
| myOrders | Customer; optional offset | Own orders, 50 per page plus has_more |
| resolveQR | Customer; token (64 chars) | Outlet and, for dine-in, authorized joined session |
| customerDetails | Customer; owned active session | Saved name/masked contact presence |
| serviceRequest | Session member; session, type, optional notes | Deduplicated request; Bill Request locks further orders |
| getBill | Session member; session | Non-cancelled table orders and total/paid |
| feedback | Customer; paid own order, four ratings, comments | Rating upsert |
| startPayment | Customer; own order | Provider order mapping/key/amount or paid flag |
| verifyPayment | Customer; own order, payment_id, signature | Server verification and token assignment |
| dashboard | Enabled team | Role/outlet-filtered operational data |
| orderStatus | Team operational roles; order, exact next status; code for Collected | State transition; Kitchen excluded from collection |
| cashPayment | Owner/Super Admin/Manager/Cashier; order, exact amount, confirm:true | Verified cash and token for pickup |
| requestStatus | Owner/Super Admin/Manager/Staff/Cashier; request, next status | Request progression |
| closeSession | Owner/Super Admin/Manager/Cashier; session | Close only after all orders are served/paid under current checks |
| saveOutlet | Owner/Super Admin/Manager; outlet, data | Validated settings, revision increment and audit |
| saveItem | Owner/Super Admin/Manager; outlet or global, item, data | Base-price/availability override; global requires Owner/Super Admin |
| saveStaff | Owner/Super Admin; email, role, outlets, permissions, enabled | Staff access upsert |
| createQR | Permitted team/QR_MANAGE; outlet, mode, table/area if relevant | Unique active QR for scope |
| regenerateQR / disableQR | Permitted team/QR_MANAGE; token, confirm:true | Replace or disable an existing QR |
| qrDownload | Permitted team/QR_VIEW or QR_MANAGE; token | Authorized QR lookup plus audit |
| saveBrand | Owner/Super Admin; data | HTTPS profile links |
| saveSubscription | Super Admin; data.plan, data.status | Configuration record only; no full billing/limits service |
| orderHistory | Owner/Super Admin/Manager; filters, offset | Search and 50-row pagination |
| orderTimeline | Owner/Super Admin/Manager/Cashier/Staff; order | Authorized full contact, receipt and events; no Kitchen access |
| saveTokenPolicy | Owner/Super Admin; scope, reset, start, padding | Global/outlet numbering policy |
| notificationJobs | Owner/Super Admin/Manager | Latest queue records filtered by outlet |
| retryNotification | Owner/Super Admin/Manager; notification | Only actually Failed jobs can be retried |
| processJobs | Enabled operational team | Bounded POS and notification processing |

All applicable per-record actions enforce outlet access. API-authorized actions are not necessarily exposed as buttons to every authorized role. For example the history UI is limited to management although timeline lookup permits some additional operational roles.

### Example request shapes (local/test only)

```json
{"action":"createOrder","outlet":"siddhartha","name":"Test Customer","mobile":"9876543210","idempotency":"local-test-order-0001","lines":[{"key":"line-1","id":"item-1","qty":1,"variant":"Half","addons":[],"instructions":"No onion"}]}
```

Use actual IDs/variants from the catalogue, retain the same customer cookie and idempotency value when retrying the same intent, and never trust client totals. Sample mobile numbers are synthetic test fixtures; do not dispatch real notifications to them. The local test harness intercepts providers.

```json
{"action":"cashPayment","order":"<canonical order id>","amount":200,"confirm":true}
```

This requires a real authorized cashier identity and the order’s exact canonical amount; 200 is an example, not a fixed price.

```json
{"action":"orderStatus","order":"<canonical order id>","status":"Collected","code":"<customer six-digit collection PIN>"}
```

Do not send spoofed hosting identity headers to a public deployment or ship the test harness’s header injection as production authentication.

### State models and invariants

Pickup: Pending + Initiated payment → payment Successful and token allocated → Accepted → Preparing → Ready for Pickup → Collected. Dine-in: Pending → Accepted → Preparing → Ready → Served, with payment/billing tracked separately. Collection requires Successful payment and exact PIN. Duplicate Ready for Pickup returns success without another ready event. Transitions otherwise require the next state and use an optimistic current-status update.

Service requests: Pending → Accepted → In Progress → Completed. Session creation starts Session Active; Bill Request changes it to Bill Requested; staff close it after required payment/service completion. Customer profiles are scoped to session plus browser identity. There is no generic session reopen endpoint.

Tokens use per-scope/per-period unique numbers and per-order uniqueness. Period date is Asia/Kolkata. Pickup token labels are not permanent globally unique IDs. The canonical order ID remains authoritative. Human order references use `RJ-` plus a short ID prefix; for exact database operations use the full canonical ID rather than assuming the short reference has an enforced global uniqueness constraint.

Payment creation uncertainty is deliberately held, not blindly retried. Successful payment retries return the existing order/token. Refund webhook handling stores a refund record and can mark fully refunded payments; there is no full refund initiation UI, cumulative partial-refund ledger or complete cancellation/refund lifecycle. Plan these before promising that scope.

### Provider connection acceptance steps

**Payments:** obtain approved merchant test credentials; bind the three Razorpay variables; configure capture; configure a reachable signed webhook; enable online payment for a test outlet; verify correct/incorrect signatures, amount/order/currency matching, capture, duplicate callbacks, failed payment, abandoned checkout and refund events. The handler recognizes payment.captured, order.paid, payment.failed and refund.processed, but reads a payment entity/order mapping; validate actual provider payloads. Webhook access through the private site’s hosting boundary must be confirmed. Do not make a private site public just to bypass a webhook problem without authorization.

**WhatsApp:** obtain business credentials and an approved sending number; configure the API version and language; approve templates matching the parameter contract above; configure GET verification and signed delivery callbacks; send to consenting test recipients; verify queued, Sent, Delivered/Read, Failed, rate-limit retry and timeout reconciliation. `whatsappConfigured()` checks sending credentials/template names, not every webhook prerequisite or template approval. A dashboard “configured” indicator is not live acceptance.

**POS:** implement the approved external adapter. The POST payload contains orderId, orderReference, token, outlet, mode, table, name, items, total and payment; the Authorization bearer authenticates the adapter and Idempotency-Key is the canonical order ID. Require HTTPS and a string externalOrderId in a successful response. Test outage/timeout/recovery and duplicate submission. The dashboard’s POS configured check is only presence of URL, not full credential or health validation.

**Scheduler:** configure a trusted service to POST the jobs endpoint with its bearer secret at a business-appropriate interval. Confirm response, queue progress and behavior with all UI pages closed. Bound each invocation and monitor backlog rather than assuming one call drains every job. Actual initial provider sends may happen during a backend action; a scheduled retry is a separate mechanism.

### Database and operational maintenance

Migrations in order: `0000_dashing_the_leader.sql` (initial platform), `0001_quiet_fenris.sql` (customer contact, token, provider and notification additions), `0002_hard_dormammu.sql` (POS retry/lease fields). Preserve migration journal/snapshots. Schema seed inserts initial outlet/settings records and merges correction defaults; it does not seed active staff passwords or production sample orders.

Back up hosted D1 before schema or privileged account maintenance. Store the encryption key independently in approved secret management and test restore with the same key; a database backup without it cannot decrypt mobile data. Define retention/deletion policy for orders, session membership, encrypted profiles, audits and notification payloads. No automated retention or full recovery system is provisioned.

Read-only SQL examples for authorized diagnostics (use the real hosting D1 console/connection; results may contain private business data):

```sql
SELECT email, role, outlets, enabled FROM staff;
SELECT id, data FROM settings WHERE id IN ('owner_initialized','token_policy');
SELECT id, revision, json_extract(data,'$.ordering_enabled') AS ordering_enabled,
       json_extract(data,'$.closed') AS closed FROM outlet_config;
SELECT id, number, outlet, status, payment, token_number FROM orders ORDER BY created_at DESC LIMIT 20;
SELECT order_id, status, attempts, error, next_retry FROM pos_jobs ORDER BY created_at DESC LIMIT 20;
SELECT order_id, type, status, attempts, failure, next_retry FROM notification_jobs ORDER BY created_at DESC LIMIT 20;
```

Do not include mobile ciphertext, raw contact details, provider credentials or customer cookies in general support logs. Application audit and external provider logs answer different questions. For payment disagreements reconcile provider reference/amount/capture with the canonical order before taking another payment.

### Known implementation edges to communicate honestly

- Dashboard fetches the latest 2,000 orders before outlet filtering; overview counts can omit older/other-scoped results at volume. History is separately paginated. Notifications fetch 250 before outlet filtering; POS overview is 100 and Audit 150.
- Date-only history bounds are applied to stored UTC timestamps, while displayed times are IST. Validate day-boundary behavior before claiming exact local-day financial reports.
- Team refresh is 15 seconds; the kitchen caption says 10. Customer status is polling, not a guaranteed push stream.
- Manager navigation includes some owner-only sections whose data/actions are restricted. Kitchen QR data is suppressed by dashboard logic even if QR flags are granted.
- `processJobs` is operational processing, not a complete tenant-isolated job administration service; the notification dispatcher runs a shared bounded queue. Full SaaS isolation is pending.
- The local mock-auth account is fixed and loopback-bound. Production uses trusted hosting authentication. Cross-device customer recovery, staff-password authentication and OTP customer login are absent.
- Cancellation status appears in history, but there is no general user cancellation action. Full refund operations, partial-payment/split billing and consolidated table checkout are not complete.
- Reopening a paid legacy order may lazily assign a missing pickup token. Review legacy migration behavior and POS queue side effects before bulk historical reads on real data.
- Unknown provider sends must be reconciled. No automatic “exactly once” delivery guarantee is possible solely from a UI status.
- Secret presence and a passing mocked test do not certify a live integration. Provider administration screens/requirements can change; consult their current official documentation when connecting them.

### Incident playbooks

**Checkout blocked:** inspect ordering_enabled, closed and hours for the selected outlet; check DB availability/key binding if contact creation fails. Do not edit frontend messages to bypass backend gating.

**Paid but no token:** identify canonical order, verify provider amount/capture/mapping or cash audit, inspect payment and assignment tables, preserve idempotency; do not issue an unrelated second charge/token by manual workaround.

**POS outage:** retain order/KDS flow, inspect pos_jobs and separate fallback notification, repair adapter/configuration, allow controlled retry with its idempotency key. Do not recreate canonical orders.

**WhatsApp missing:** check feature switch, event existence, destination masking, credentials/templates, provider acceptance and callback signature. Retry Failed jobs only through authorized action; reconcile unknown sends first.

**Owner locked out:** verify hosting access, sign-in identity and enabled staff row. Escalate to authorized account owner; no public password reset or bootstrap bypass exists.

**Bad deployment:** disable affected ordering through authorized settings if necessary; preserve data and keys; choose a compatible known-good source/version, considering forward-applied schema; deploy through Sites and verify terminal success. A code rollback does not reverse business data or provider charges.

### Handover acceptance checklist

Record the responsible person and pass/fail evidence for: owner sign-in; every staff role/outlet; anonymous/customer site access; four pickup QRs and Kuvempunagar tables; required mobile and canonical quote; cash-to-token; captured online payment-to-token; kitchen progression and PIN verification; dine-in additional orders, bill and closure; provider outage independence; separate WhatsApp destinations and real delivery; duplicate/retry/reconciliation behavior; history/receipt accuracy; exact business hours/time-zone behavior; mobile/browser use; backup restore; credential ownership; scheduler/monitoring; and remaining backlog sign-off.

Deliver actual credentials through a secure owner-to-owner transfer separately, with account owner, purpose and recovery contact recorded. These manuals describe where credentials are used; they do not invent unknown passwords or expose reusable secrets in a general source download.
