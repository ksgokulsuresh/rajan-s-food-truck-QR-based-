# Rajan’s Food Truck — Client Guide

Handover date: 14 September 2026. This guide describes the published correction revision. It does not certify that every feature in the original specification is production-ready.

## Website and team access

- Website: https://rajans-food-truck.rockspo890.chatgpt.site
- Owner/team dashboard: https://rajans-food-truck.rockspo890.chatgpt.site/operations

The website was published privately for its owner. Customer and staff access requires the appropriate website sharing configuration as well as staff permissions. A working link alone does not mean the restaurant is publicly launched.

Sign in to the dashboard with the authorized account. If initial owner setup has not been completed, use the confidential setup code supplied separately. Do not share this code with customers. Once owner setup succeeds, it cannot be claimed again. Add staff through **Team**, assigning the correct role and outlet.

## Why checkout may be blocked

“Online ordering is being set up for this outlet. Please order with the Rajan’s team.” means that ordering is disabled for that outlet. This was the initial setting, not a Petpooja error.

In **Locations**, select the outlet, review its configuration, enable ordering and save. Check temporary closure and opening hours too. Confirm the menu, prices, taxes, service charges and staff coverage before taking real orders. Enabling ordering does not connect an online payment provider automatically.

## Outlet workflows

| Outlet | Customer workflow |
| --- | --- |
| Siddhartha Layout | Pickup |
| Vijayanagar 2nd Stage | Pickup |
| Bannimantap | Pickup |
| Kuvempunagar | Pickup or table-QR dine-in |

Use the correct outlet QR. Dine-in customers at Kuvempunagar must scan their table QR; pickup customers must use the pickup flow.

## What customers can do

Browse the supplied 66-item catalogue, search and filter dishes, select existing variants/add-ons, and add instructions. Pure veg uses green labels; non-veg uses red labels. The site explains that veg and non-veg are cooked separately. Drinks are grouped separately.

Checkout requires a name and a valid Indian mobile number. Details can be reused for the same active dine-in session. Full mobile numbers are not shown in customer-facing order responses.

For pickup: place order → verified payment → token → accepted → preparing → ready for pickup → collected. The permanent order reference, customer token and six-digit collection PIN are different identifiers. Keep the token visible for queue identification; the collection PIN verifies handover.

Online payment needs the payment-provider setup described below. Authorized staff can confirm the exact cash amount received in **Cashier**. A pickup order cannot be accepted by the kitchen before payment verification. Never mark payment received before collecting it.

Tracking keeps the token visible. After verified payment, customers can open their receipt and submit feedback. Keep the same browser/device for access to saved orders; customer account login or cross-device order recovery is not implemented.

Dine-in preserves table service, additional orders, assistance requests and table bill requests. Pickup tokens do not replace table identity.

## Daily operation

1. **Locations:** check operating hours, closure, ordering, preparation estimate and outlet settings.
2. **Menu:** check availability and supported price overrides.
3. **Kitchen:** accept eligible orders, mark Preparing, then Ready for Pickup or Ready for table service.
4. **Cashier:** verify cash received and payment status.
5. **Service:** handle table requests and complete service actions.
6. At collection, verify the pickup PIN and mark Collected. For dine-in, mark Served.
7. **Order history:** filter orders and open a record to see its receipt, authorized contact and timeline.
8. **WhatsApp / Integrations:** investigate failed delivery or POS sync without deleting the canonical order.

Available dashboard sections depend on the team member’s role and assigned outlets.

## Tokens, QR codes and notifications

Token numbers start with independent outlet sequences by default, reset daily in India time and display three digits. Owners can change outlet rules or explicitly choose global numbering in Locations. Changing a starting number does not renumber past orders.

In **QR codes**, download or print an existing QR without changing its destination. Regenerating/replacing a QR is a separate action: replace physical signage if its old token is revoked. Keep Kuvempunagar table and pickup QRs distinct.

Customer-ready WhatsApp messages and restaurant operational fallback messages are separate. The configured initial operational number is +91 87605 90808; an authorized owner can change it per outlet. The customer destination is the number entered at checkout.

When live WhatsApp is configured, the backend Ready for Pickup event creates the customer message. Repeated Ready presses do not create duplicate events. “Setup required”, “Sent”, “Delivered”, “Failed” and “Delivery unknown” are different states; Sent is not proof of delivery. Unknown delivery needs provider checking before a resend.

## Setup still required before full launch

| Area | Required work |
| --- | --- |
| Online payments | Merchant credentials, capture settings, webhook configuration and real provider acceptance tests; enable the outlet payment option afterward. |
| WhatsApp | Business account credentials, approved ready/fallback templates, webhook setup and real delivery tests. |
| Petpooja | Official integration approval, credentials, outlet mapping and an approved adapter. Its failure must not block website orders. |
| Background retries | A trusted scheduler must be connected so retries continue when team pages are closed. |
| Public access | Confirm business readiness, then explicitly authorize the required website audience. |
| Operations | Confirm staffing, menu/prices, tax/service settings, hours, review links, backups and recovery arrangements. Bannimantap’s review link still needs confirmation. |

The correction workflow passed automated tests with simulated providers. No real payment or WhatsApp delivery was certified by those tests. The larger original specification still includes unfinished administration, advanced analytics, catalogue management, subscription, offline/PWA and game requirements.

## Files supplied

The project ZIP contains the application source, existing assets, database schema/migrations, tests, setup template, technical documentation and original supplied reference files. It also includes this guide and README_DEVELOPER.md. It is a source handover, not a copy of the hosted customer/order database. Credentials are intentionally supplied separately through secure administration.

---

## Detailed operating manual — start here if using the site for the first time

### 1. Passwords, codes and accounts: what to enter, and where

**There is no restaurant staff password, default admin password or common staff PIN in this application.** Do not try sample passwords such as admin/1234. Every team member uses their own ChatGPT sign-in. The restaurant owner authorizes the email associated with that sign-in.

| Item | Where it comes from | Where to use it | Who should have it |
| --- | --- | --- | --- |
| ChatGPT account sign-in | The individual’s existing account and its chosen sign-in method | “Sign in with ChatGPT” on the team page | That individual only |
| Restaurant staff access | Owner adds the exact sign-in email in Team | Applied automatically after sign-in | Named authorized staff |
| Owner setup code | Original private project handoff; developer-managed `OWNER_SETUP_CODE` secret | “Owner setup code” field, only while first-time setup is pending | Intended owner only |
| Customer token, for example #042 | Generated after verified pickup payment | Customer tracking and kitchen queue | Customer and serving team |
| Six-digit collection PIN | Generated for the individual order; shown in customer tracking after payment | “Verify pickup” dialog | That customer and the staff completing collection |
| Table/outlet QR | Generated under QR codes | Scanned with the customer’s phone camera | Customers using that location/table |
| Payment/WhatsApp API keys | Provider account administrators | Server configuration, never a customer form | Developer/authorized administrators |

The owner setup code is **not** a reusable login password. If the screen says “Owner access is already configured”, use the already authorized owner account. Re-entering or changing the setup code does not transfer ownership. The original hosting owner account recorded during this project was `rockspo890@gmail.com`; that does not prove which account completed the application’s one-time owner claim. Confirm the role shown on the operations page.

No actual account password is stored in these manuals. The original private setup handoff and the configured server secret are the source for the setup code. The client must obtain it from the project owner if setup is still pending. Provider passwords are managed with the respective account provider, not in this restaurant dashboard.

### 2. First-time owner sign-in

1. Open the Owner/team dashboard link near the top of this guide.
2. If the hosting platform prevents opening the site at all, ask its owner to grant access. This happens before restaurant role checks.
3. Click **Sign in with ChatGPT** and use the intended owner account.
4. If **Owner setup is pending** appears, enter the privately supplied owner setup code, then click **Activate owner access**.
5. If the operations screen opens, confirm the email and role in the header.
6. If “Your account does not have team access” appears, sign in with the existing authorized owner account or have that owner add your exact email.
7. Do not create another restaurant or reset the database to solve a sign-in problem. Ask the developer to investigate account ownership instead.

The dashboard currently has no restaurant-specific password reset, owner-transfer or staff account creation form. On a shared computer, end your authenticated session using the hosting/account sign-out controls before leaving. The restaurant dashboard itself does not include a dedicated logout button.

### 3. Add, change or disable a team member

Performed by Owner; Manager cannot grant staff access.

1. Ask the person for the email they will actually use to sign in with ChatGPT. Do not ask for their password.
2. Open **Team** and use the add-team control.
3. Enter **Staff email / Sign-in email** without spaces.
4. Select **Manager**, **Kitchen**, **Cashier** or **Staff**.
5. Tick at least one permitted outlet. Tick multiple outlets only if the person works across them.
6. Optionally grant **View and download QR codes** or **Create and manage QR codes** where needed.
7. Leave **Access enabled** on, then click **Save access**.
8. Make sure the website’s own sharing settings allow the person to open it. Saving a staff record alone does not change website sharing or send a sign-in invitation email.
9. Ask the person to open `/operations`, sign in with the exact saved email, and confirm their role/outlet.
10. To change access, edit that team record, change role/outlets, then **Save access**.
11. When the person leaves, switch **Access enabled** off and save. Historical orders and audit records remain.

Editing an email to a different address can create a separate staff record rather than rename the original. Disable the old address explicitly. Owner/Super Admin records cannot be changed through this form.

### 4. Which role should each person receive?

| Role | Normal use | Important restriction |
| --- | --- | --- |
| Owner | All restaurant operations, global menu, staff access, global token policy, brand links and audit | Initial owner setup is a separate one-time process |
| Manager | Operational management, history, outlet menu/settings, service, cash, kitchen and notifications | Assigned outlets only; cannot edit staff, global menu, brand profiles or global token policy |
| Kitchen | Read preparation notes; Accept, Preparing, Ready and table-service progression | Cannot verify cash or complete pickup collection |
| Cashier | Confirm cash, handle service/table closure and verify pickup | Assigned outlets only |
| Staff | Assistance requests and pickup handover | Cannot record cash or close table sessions |

QR permissions can add QR tools. Current Kitchen QR display has a limitation even when QR permission is assigned; use a Manager or other authorized role for QR administration. Some Manager tabs may be visible but contain no owner-only data or reject an owner-only action; visibility is not permission.

### 5. Set up each location, field by field

Open **Locations**, choose the outlet and open its settings. After making changes click **Save outlet**. Repeat separately for every outlet.

| Field | Meaning / what to enter |
| --- | --- |
| Enable online ordering | Allows website order submission. Turn on after setup; it does not by itself enable a payment gateway. |
| Temporarily closed | Blocks new orders at this location while preserving existing records. |
| Active location | Current customer-facing location text, especially for trucks. |
| Opens (IST), Closes (IST) | Local Indian time. Set both. Outside that window checkout is blocked. |
| Tax %, Service charge % | Business-approved percentages, between 0 and 100. Initial values were zero. |
| Reset rule | Daily (IST), or Never reset for outlet tokens. |
| Starting number | Integer from 1 to 999999 for a new numbering period. |
| Display digits | 1–6 digits; for example three digits displays 042. |
| Estimated preparation (minutes) | Integer 1–240; an estimate, not a live promise. |
| Enable online payments | Enables the customer payment option only when the provider is also configured. |
| Operational fallback number | Restaurant destination, using a valid Indian mobile number. |
| Operational fallback enabled | Allows a separate restaurant fallback event when POS sync is unavailable. |
| Customer ready alerts enabled | Allows customer-ready events to their checkout numbers. Delivery still needs WhatsApp setup. |
| Google review URL | Exact HTTPS review link for this outlet. Do not substitute another location’s link. |

Under **Configure token numbering**, Owner can choose **Separate per outlet** or **One shared sequence across all outlets**, then **Save token policy**. Global rules override individual outlet token rules. Previously issued numbers never change. If a start number appears not to take effect, it applies at the next new numbering period.

### 6. Take a complete pickup order with cash

1. Customer opens the site or scans the correct pickup QR.
2. Confirm the outlet before adding food. Select dishes, size/variant, add-ons and instructions.
3. Review the bag/cart, quantity and total.
4. Enter name and mobile number, then submit the order once.
5. Before cash is verified, the order has no token and will not enter the eligible pickup kitchen queue. This is expected.
6. Customer pays the cashier. Cashier opens **Cashier**, locates the correct name, order reference and outlet, then clicks **Record cash received**.
7. Confirm the displayed total; type the exact amount in **Enter amount received (₹)**. Click **Confirm received payment** only after collecting full payment.
8. The customer receives a token after verification; refresh tracking if necessary.
9. Kitchen opens **Kitchen**, checks the outlet and food/instructions, clicks **Accept order**, **Mark Preparing**, then **Mark Ready for Pickup** when the food is actually ready.
10. Customer sees their token marked ready. A WhatsApp alert is delivered only if the provider is fully connected and delivery succeeds.
11. Staff opens **Service → Ready for pickup** or Cashier, then **Verify pickup**.
12. Ask the customer to open tracking and read their six-digit **Collection PIN**. Enter it and click **Verify & mark collected**.
13. The order becomes Collected. Receipt remains in that browser’s order history.

The queue token is not the collection PIN. Never enter a token such as 042 into the six-digit PIN field. If payment or readiness is missing, resolve that state first instead of bypassing collection checks.

### 7. Take a complete online-paid pickup order

Use this only after the developer confirms the gateway has passed provider testing.

1. Customer follows the same food/name/mobile checkout steps.
2. Click the available secure payment control and complete the provider’s payment window.
3. Wait for server verification. Closing the window or seeing a payment animation is not proof that the restaurant has received payment.
4. Once verified, the site shows **Order Confirmed** and the token. Continue with Kitchen and pickup verification exactly as in the cash flow.
5. If the bank appears debited but the site still says pending, keep the order/payment reference and ask the cashier/developer to reconcile it. Do not immediately charge again or mark cash received for the online transaction.

### 8. Complete a Kuvempunagar dine-in visit

1. Customer scans the QR physically placed on their table. Confirm the displayed table and outlet.
2. Place an order with customer details. Other diners may scan the same table QR and join the same active session.
3. The kitchen sees the table, order items and instructions. Use Accept → Preparing → Ready → Served.
4. Customers can add orders during the active session. Saved customer details are reused only for that same customer/browser and session.
5. Use assistance controls for Call Waiter, Water, Cutlery, Napkins, Cleaning, Special Request, Menu Help, High Chair, Change Table or Other.
6. Staff handles each request in **Service**: Accept request → Start request → Complete request.
7. Customer requests the table bill when finished. **Bill Request** changes the session state and prevents additional orders; do not request it early if diners still want to add food.
8. Cashier confirms payment for the individual unpaid orders. The table bill summarizes totals/paid amounts; a full split-bill or single consolidated online table-payment workflow is not implemented.
9. Make sure all table orders are served and paid. Manager/Owner/Cashier opens **Service → Table sessions → Close paid session** and confirms.
10. The next diners scan again to start a fresh visit.

If a table is accidentally put into Bill Requested, there is no normal “reopen for ordering” control in this version. Escalate to the manager/developer. Do not create a pickup order and pretend it belongs to the table.

### 9. Use every dashboard section

**Overview:** select an outlet and reporting period (last 24 hours, 7 days, 30 days or custom). Read verified revenue, order count, average paid order, live orders, table sessions, requests and average preparation. This is an operational overview, not a complete accounting report. The current dashboard loads up to the latest 2,000 orders across the platform before filtering, so large-volume/historical reports can be incomplete. Use history for older records and ask the developer for complete reporting/export work.

**Order history:** choose outlet, enter a name/order/token/last four mobile digits, dates, payment or status filters, then **Search history**. Use **Previous/Next** for pages of 50. Click the order reference to open its receipt, authorized contact, timeline, POS state and separate WhatsApp records. Search does not silently search all of a customer’s private account data.

**Kitchen:** choose outlet and queue filter. Read variants, add-ons, special notes and PURE VEG / NON-VEG before cooking. Advance one stage at a time. The implementation polls the team dashboard every 15 seconds even though the kitchen caption says 10 seconds; use the refresh button when needed. Keep this page open during service.

**Service:** handle active assistance/bill requests, table sessions and ready pickups. Completing an assistance request is separate from serving food or receiving payment.

**Cashier:** select the correct order, collect exact cash, confirm it, then verify pickup when ready. There is no general manual “mark online payment successful” button.

**Menu:** select a specific outlet before editing outlet prices. “All permitted locations” corresponds to global menu editing, restricted to Owner/Super Admin. Search for a dish, click **Edit**, change **Price from (₹)** or **Available to order**, then **Save changes**. Base-price changes shift existing size/variant prices by the same amount. This version cannot add/remove dishes or independently edit each variant price through the screen.

**Locations:** configure the fields listed above. Changing one outlet does not automatically update all outlets.

**QR codes:** choose outlet/service mode, preview, download, print or manage codes as described below.

**Team:** Owner manages sign-in email, role, outlets, QR permissions and enabled state. No staff password is created or displayed.

**Integrations:** inspect payment/WhatsApp readiness and the POS queue. The dashboard is not a provider account creation wizard. Give configuration work to the developer. Official profile links can be edited by Owner using the profiles control.

**WhatsApp:** read event type, masked destination, status, attempts and timestamps. Use **Refresh** to reload. **Process pending jobs** requests processing; it does not make missing provider credentials appear. **Retry failed delivery** is only available for actual Failed records. Never recreate an order to resend a notification.

**Audit:** Owner views recent recorded actors/actions/times. It shows the latest 150 events, not an unlimited export or all possible diagnostics.

### 10. Create, print, replace or disable a QR

1. Open **QR codes**, choose the outlet and create an ordering QR.
2. Select Pickup; for Kuvempunagar only, choose Dine-in and enter an unambiguous table name and area/floor.
3. Click **Create QR**. If an active QR already exists for that outlet/mode/table, download the existing one instead.
4. Open its preview. Check outlet and table text before printing.
5. **Download PNG** creates a printable image; **Print** opens the browser print dialog. Download again whenever needed; it does not change the code.
6. Select multiple codes and use the ZIP-download action where available. For multiple printed signs, print the downloaded PNGs using your normal print workflow; a complete bulk-print workflow is not supplied.
7. Replace/regenerate only when necessary. Confirm the action, download the new image and replace the physical sign. The old code becomes Replaced and stops working.
8. Disable a code if it should no longer accept scans. Existing orders remain recorded.
9. Test scans with a real customer-access account/device after website sharing has been configured. A private-owner-only site will not become public merely because its QR is printed.

### 11. Customer tracking, receipts, reviews and waiting game

Customers reopen their order tracking in the same browser. The token stays visible for active pickup orders; the detailed view includes status, payment and collection PIN after payment. Choose **Receipt** after verified payment to view item quantities, variants/add-ons, tax/service/discount totals and payment reference. A separate PDF receipt download or WhatsApp receipt delivery is not implemented.

**Leave feedback** collects Food, Service, Cleanliness and Overall ratings (1–5) and optional comments. The Google review link opens the configured outlet link and is optional. **While you wait** opens the small tap game. Games are optional and do not create or verify payment or generate WhatsApp events.

Do not clear browser data, use another browser or switch devices expecting automatic order recovery. The current customer identity cookie expires after 30 days unless renewed by activity; server records and customer browser access have different lifetimes. There is no verified mobile-login recovery screen.

### 12. Troubleshooting reference

| Message / symptom | What to check / do |
| --- | --- |
| Site cannot be opened by staff/customer | Hosting audience/access first; restaurant staff roles alone cannot grant website access. |
| Your account does not have team access | Exact sign-in email, Access enabled and selected outlet(s). Ask Owner to fix Team. |
| Invalid owner setup code | Use the original private code, without spaces; developer checks the configured secret. |
| Owner access already configured | Use the authorized owner account. The code cannot create a second owner. |
| Ordering is being set up | Locations → Enable online ordering → Save outlet. |
| Outlet temporarily closed | Manager checks temporary closure. Choose another outlet if appropriate. |
| Outside ordering hours | Check both opening/closing values in IST. |
| No secure online payment button | Provider configuration and outlet online-payment switch are both required. |
| No token | Pickup payment is not verified yet; dine-in uses tables rather than pickup tokens. |
| Cannot accept a pickup order | Confirm verified payment first. |
| Invalid pickup code | Ask for the six-digit collection PIN for this exact order/outlet, not the token. |
| Order changed / invalid transition | Refresh the queue; another staff member may have advanced it already. |
| Enter valid mobile | Use a valid 10-digit Indian mobile, optionally with +91. |
| Secure customer details not configured | Developer must repair runtime encryption-key configuration; customer cannot fix this. |
| Menu changed / sold out | Review availability and cart, obtain a fresh quote before resubmitting. |
| QR no longer active | Use the latest printed code or ask staff; do not revive old signage. |
| Active QR already exists | Download that code or deliberately replace it. |
| Table not accepting additional orders | A bill was requested or the session closed; ask the manager. |
| All table orders must be served and paid | Complete those states before closing the session. |
| WhatsApp Setup required | Developer must configure provider credentials and approved templates. |
| WhatsApp Sent, not Delivered | Provider accepted it; actual delivery has not been confirmed. |
| WhatsApp Delivery unknown | Developer reconciles provider logs before retrying. |
| Petpooja Awaiting integration / retry status | Continue canonical KDS operation; developer checks the adapter. |
| Too many attempts | Wait a minute and retry once; do not repeatedly tap. |
| History has no results | Broaden dates, confirm outlet/filter and search, then page through results. |
| Forgotten staff password | There is no restaurant password. Recover the person’s sign-in through their account provider. |

### 13. Opening, shift change and closing checklists

**Before opening:** confirm outlet/location and hours; verify internet and team sign-in; check items/prices/availability; confirm cash procedure and gateway readiness; check kitchen/service coverage and QR signs; enable ordering only when ready.

**During service:** keep Kitchen/Service/Cashier open on the right outlets; collect before confirming cash; mark food ready only when ready; verify collection PIN; review notification failures without duplicate sends; keep veg and non-veg preparation separate.

**Shift change:** incoming staff sign in with their own account; review preparing/ready/uncollected orders, pending cash and open table requests; do not share one login or close unfinished sessions.

**At closing:** stop new orders using temporary closure or configured hours; finish accepted orders; reconcile payments and uncollected food; close served/paid table sessions; record any unresolved provider issues for the developer. Do not delete orders to make the dashboard appear clear.

### 14. Information the client must hand to the developer

Provide the intended owner and team sign-in emails; each role/outlet assignment; confirmed opening times, prices, tax/service configuration and prep estimates; final table names/areas; exact review/profile links; operational WhatsApp destinations; and named administrators for the merchant, WhatsApp and POS accounts. Send secrets through a secure channel, never in public signage or general staff instructions.

Ask for confirmation of payment acceptance, WhatsApp delivery, scheduler operation, public access, backup restoration and device testing before accepting a full public launch. Features listed as pending earlier in this guide remain pending; detailed instructions do not create those missing features.
