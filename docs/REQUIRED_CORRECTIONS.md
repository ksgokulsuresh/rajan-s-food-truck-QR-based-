# Required corrections implementation

The supplied “Rajan’s Food Truck — Required Corrections” PDF defines the customer/token/WhatsApp changes implemented in this revision. The approved written brand is **Rajan’s Food Truck** throughout the customer, receipt, team and QR interfaces.

## Implemented customer flow

Checkout requires customer name and an Indian mobile number, normalized to +91 plus ten digits. Orders and active-session profiles store AES-GCM encrypted mobile values with a separate last-four display field. Public/customer responses exclude ciphertext and full numbers. A customer’s saved details can be reused only in that same authorized active dining session. Full mobile access is limited to an authorized order timeline lookup for Owner, Super Admin, Manager, Cashier or Staff, with outlet checks; Kitchen has no such access.

The immutable canonical order ID and human order reference remain separate from the customer token. New pickup orders are saved unpaid and cannot be accepted by the kitchen before verified payment. Successful payment and token allocation are committed in one transaction. The per-order assignment and per-scope/period number uniqueness constraints prevent duplicate allocation. Concurrent retries cannot consume a second token for an already paid order. Existing paid legacy pickup orders receive a token when reopened, without replacing their IDs or re-enqueuing already synchronized POS orders.

The default is independent outlet numbering, daily reset in Asia/Kolkata, starting at 1 and padded to three digits. Each outlet’s reset/start/padding is editable. The owner can explicitly select one global sequence, with its own rules. Changing the starting value affects a new numbering period, not previously assigned tokens.

After verified payment the customer sees an Order Confirmed screen with the prominent token, outlet, items, amount, verified state, preparation estimate and tracking button. A sticky token strip and token-first order tracking keep it visible. Receipts retain order reference, token, customer name, date/time, quantities, variants/add-ons, discount/tax/service totals and verified payment method/reference. History supports pagination; records are not deleted on completion.

Kuvempunagar dine-in continues to use table sessions and table service; pickup numbering never replaces table context. Pickup orders at Kuvempunagar use the same verified-payment/token flow as the trucks.

## Payment integration

Cash confirmation remains available only to permitted cashiers/managers. Razorpay integration is now implemented behind hosted credentials and an outlet-level switch. The server creates the provider order, retains the mapping, validates the checkout HMAC using the server-stored provider order ID and fetches the payment to require the exact INR amount, matching order and `captured` status. A frontend callback alone cannot mark payment successful.

The signed webhook endpoint `/api/hooks/razorpay` processes captured payments, failures and processed refund information. Duplicate captures return the existing payment/token. An uncertain provider-order creation remains under reconciliation instead of being retried blindly and risking a second provider order. Real provider keys, automatic capture configuration, webhook delivery and a provider sandbox/live acceptance run remain required.

## Independent notifications and POS

`notification_jobs` is a durable outbox with a unique order/type event key. The backend Ready for Pickup transition enqueues exactly one **Customer ready** event. Its destination is the customer’s encrypted checkout number. The message includes the approved brand, token, ready status, collection instruction, correct outlet and immutable order reference. Repeated Ready taps return the current result without a second message.

**Operational fallback** is a separate event type and destination. The client-provided number is a seed configuration value from `lib/outlet-defaults.json`; it is merged once into existing outlet records and can be changed by the owner. It is not embedded in delivery logic. When the POS adapter is unavailable, the canonical paid order and token remain available to the KDS. A fallback job contains the outlet, token/table, reference, customer name, masked mobile, item quantities, variants/add-ons, special instructions, verified payment, total and failure reason. Full mobile remains available to authorized staff through order history.

Sending uses approved Meta WhatsApp templates. Template body variables, in order:

- Customer ready: token; outlet name; order reference. The approved template’s fixed wording must include “Rajan’s Food Truck”, readiness and the counter collection instruction.
- Operational fallback: outlet; token or table; order reference; customer name; masked mobile; item list; instructions; total. Fixed wording must identify Rajan’s Food Truck, a paid fallback order and the POS-unavailable reason.

Configure template names and language as hosted values. Provider acceptance records `Sent`; signed WhatsApp status webhooks update Delivered/Read/Failed. Provider HTTP 429 responses schedule bounded exponential retry; actual failed deliveries allow an authorized retry. Network timeouts or interrupted sends become Delivery unknown and require reconciliation, because the provider may already have accepted the message. Sent, Delivered and Read jobs are not resent merely because the queue is polled.

POS sync runs independently after payment. The optional `POS_ADAPTER_URL` is an approved server-side adapter contract, not an invented Petpooja endpoint. It receives the canonical order and idempotency key, and must return `externalOrderId`. Configure it only after official Petpooja documentation, credentials and outlet mapping are approved. Retries are bounded with delay and preserve the canonical order; the adapter must honor the supplied idempotency key.

## Owner controls and timeline

Order history filters by date, outlet, order reference/token, customer name or last-four digits, payment and status. Each order opens its full receipt, authorized contact, chronological lifecycle, POS mapping/status and separate WhatsApp records. The WhatsApp screen shows destination masking, type, channel, attempts, created/sent/delivery times, status, failure and retry controls. Token configuration and operational destination are editable in Locations.

## Runtime setup still required

The following are not fabricated, bypassed or claimed live:

- Razorpay merchant keys, webhook secret, automatic capture and real provider acceptance.
- Meta WhatsApp Business access token, phone number ID, supported API version, app secret, webhook verification token and approved templates/recipient permissions.
- Official Petpooja approval and an operational adapter.
- A trusted scheduler invoking POST `/api/jobs` with the `JOBS_SECRET` bearer token for retries while team pages are closed. The initial ready/fallback dispatch happens directly on the backend event; the team workspace also processes bounded pending jobs. The Site does not claim to have provisioned a Cloudflare cron trigger.

`CUSTOMER_DATA_KEY` and `JOBS_SECRET` were added as hosted secrets. The original owner setup secret was preserved. The encryption key must be retained across deployments to read existing mobile records. Never commit or display it.

The Site’s private audience and outlet ordering/closure settings are preserved. Online checkout is shown only when both provider configuration and the outlet online-payment switch are enabled. POS availability is never consulted to block menu browsing, cart creation, checkout, payment verification or token assignment.

## Validation and acceptance boundary

The correction acceptance test uses synthetic customers and intercepted provider requests; no payment is charged and no WhatsApp message is sent. It covers the PDF’s Token #42 scenario: customer details, signed verified online payment, token assignment, KDS progression, POS outage, operational fallback, independent customer Ready notification, duplicate Ready prevention, persistent tracking and owner timeline. It also verifies global versus outlet numbering, encrypted storage, masked customer responses and same-session detail reuse. Domain and API tests pass; TypeScript and the production build are checked before publication.

Live delivery and live payment acceptance remain blocked by the absent external credentials. This revision does not claim that the PDF’s live end-to-end acceptance gate has passed. Other unfinished items in the original larger V1 specification are not expanded by this correction task.
