import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const esbuildPath=readdirSync('node_modules/.pnpm').find(s=>/^esbuild@/.test(s));
const {build}=await import(pathToFileURL(process.cwd()+'/node_modules/.pnpm/'+esbuildPath+'/node_modules/esbuild/lib/main.js'));
const sql=new DatabaseSync(':memory:');
for(const f of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
class Statement{constructor(q,v=[]){this.q=q;this.v=v}bind(...v){return new Statement(this.q,v)}async first(){return sql.prepare(this.q).get(...this.v)||null}async all(){return {results:sql.prepare(this.q).all(...this.v)}}async run(){const r=sql.prepare(this.q).run(...this.v);return {meta:{changes:Number(r.changes)}}}}
globalThis.TEST_ENV={OWNER_SETUP_CODE:'test-owner-secret',CUSTOMER_DATA_KEY:Buffer.alloc(32,7).toString('base64'),DB:{prepare(q){return new Statement(q)},async batch(stmts){sql.exec('BEGIN');try{const r=[];for(const s of stmts)r.push(await s.run());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}}};
await build({entryPoints:['app/api/platform/route.ts'],outfile:'/tmp/rajans-api-test.mjs',bundle:true,platform:'node',format:'esm',plugins:[{name:'test-env',setup(b){b.onResolve({filter:/^cloudflare:workers$/},()=>({path:'test-env',namespace:'mock'}));b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const env=globalThis.TEST_ENV;',loader:'js'}))}}]});
const {POST,GET}=await import('file:///tmp/rajans-api-test.mjs');
const owner={'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'owner@test.com'};
const kitchen={'oai-authenticated-user-id':'kitchen-id','oai-authenticated-user-email':'kitchen@test.com'};
const c1='a'.repeat(64),c2='b'.repeat(64);
async function call(action,data={},headers={},customer=c1){const response=await POST(new Request('https://test.local/api/platform',{method:'POST',headers:{'Content-Type':'application/json',origin:'https://test.local',cookie:'rajan_customer='+customer,...headers},body:JSON.stringify({action,...data})}));return {status:response.status,...await response.json()}}
const line={key:'x',id:'item-1',qty:1,variant:'Half',addons:[],instructions:'No onion'};
let order,pickupQr,tableQr,session;
test('Full API journey with authorization, canonical prices and secure QR context',async()=>{
 assert.equal((await call('dashboard')).status,403);
 assert.equal((await call('bootstrap',{code:'wrong'},owner)).status,400);
 assert.equal((await call('bootstrap',{code:'test-owner-secret'},owner)).ok,true);
 assert.equal((await call('bootstrap',{code:'test-owner-secret'},owner)).status,400);
 const response=await GET(new Request('https://test.local/api/platform?view=menu&outlet=siddhartha'));assert.equal(response.status,200);const catalog=await response.json();assert.equal(catalog.items.length,66);
 assert.equal((await call('createOrder',{outlet:'siddhartha',lines:[line],name:'Guest',mobile:'9876543210',idempotency:'test-123456789012345'})).status,400);
 for(const outlet of ['siddhartha','kuvempunagar'])assert.equal((await call('saveOutlet',{outlet,data:{ordering_enabled:true,closed:false,tax_percent:0,service_percent:0}},owner)).ok,true);
 const data={outlet:'siddhartha',lines:[{...line,total:1}],name:'Guest',mobile:'9876543210',idempotency:'test-123456789012345'};
 order=(await call('createOrder',data)).order;assert.ok(order);assert.equal(order.total,200);assert.equal(order.payment,'Initiated');assert.equal(order.token_number,null);assert.ok(!JSON.stringify(order).includes('9876543210'));assert.ok(!('mobile_encrypted' in order));assert.equal(order.session,null);assert.equal(sql.prepare('SELECT count(*) n FROM sessions').get().n,0);
 assert.equal((await call('createOrder',data)).order.id,order.id);assert.equal(sql.prepare('SELECT count(*) n FROM orders').get().n,1);
 assert.equal((await call('myOrders',{}, {},c2)).orders.length,0);
 assert.equal((await call('cashPayment',{order:order.id,amount:200,confirm:true})).status,403);
 assert.equal((await call('feedback',{order:order.id,ratings:[5,5,5,5]})).status,400);
 assert.equal((await call('saveStaff',{email:'kitchen@test.com',role:'Kitchen',outlets:['kuvempunagar'],permissions:[]},owner)).ok,true);
 assert.equal((await call('orderStatus',{order:order.id,status:'Accepted'},kitchen)).status,400);
 assert.equal((await call('orderStatus',{order:order.id,status:'Accepted'},owner)).status,400);
 assert.equal((await call('cashPayment',{order:order.id,amount:1,confirm:true},owner)).status,400);
 const paid=await call('cashPayment',{order:order.id,amount:200,confirm:true},owner);assert.equal(paid.ok,true);assert.equal(paid.order.token_number,'001');
 assert.equal((await call('cashPayment',{order:order.id,amount:200,confirm:true},owner)).order.token_number,'001');
 for(const status of ['Accepted','Preparing','Ready for Pickup'])assert.equal((await call('orderStatus',{order:order.id,status},owner)).ok,true);
 assert.equal((await call('orderStatus',{order:order.id,status:'Ready for Pickup'},owner)).duplicate,true);
 assert.equal(sql.prepare("SELECT count(*) n FROM notification_jobs WHERE type='Customer ready'").get().n,1);
 assert.equal(sql.prepare("SELECT count(*) n FROM notification_jobs WHERE type='Operational fallback'").get().n,1);
 assert.equal((await call('orderStatus',{order:order.id,status:'Collected',code:'000000'},owner)).status,400);
 assert.equal((await call('orderStatus',{order:order.id,status:'Collected',code:order.pickup_code},owner)).ok,true);
 assert.equal((await call('feedback',{order:order.id,ratings:[5,4,5,4],comments:'Great'})).ok,true);
 const ownOrder=(await call('myOrders')).orders[0];assert.ok(ownOrder.review_url.includes('12.30208'));assert.equal(ownOrder.payment,'Successful');
 pickupQr=(await call('createQR',{outlet:'siddhartha',mode:'Pickup'},owner)).token;assert.equal(pickupQr.length,64);assert.equal((await call('resolveQR',{token:pickupQr})).session,undefined);assert.equal(sql.prepare('SELECT count(*) n FROM sessions').get().n,0);
 assert.equal((await call('qrDownload',{token:pickupQr},kitchen)).status,400);assert.equal((await call('qrDownload',{token:pickupQr},owner)).qr.token,pickupQr);
 assert.equal((await call('createQR',{outlet:'siddhartha',mode:'Dine-in',table:'Table 1'},owner)).status,400);
 tableQr=(await call('createQR',{outlet:'kuvempunagar',mode:'Dine-in',table:'Table 01',area:'Main floor'},owner)).token;
 session=(await call('resolveQR',{token:tableQr})).session;assert.equal(session.outlet,'kuvempunagar');assert.equal(session.table_name,'Table 01');assert.equal((await call('resolveQR',{token:tableQr},{},c2)).session.id,session.id);
 assert.equal((await call('createOrder',{...data,idempotency:'wrong-outlet-1234567',session:session.id})).status,400);
 assert.equal((await call('getBill',{session:session.id},{},'c'.repeat(64))).status,400);
 const req=(await call('serviceRequest',{session:session.id,type:'Need Water'}));assert.ok(req.ok);assert.equal((await call('serviceRequest',{session:session.id,type:'Need Water'})).id,req.id);
 const newQr=(await call('regenerateQR',{token:pickupQr,confirm:true},owner)).token;assert.notEqual(newQr,pickupQr);assert.equal((await call('resolveQR',{token:pickupQr})).status,400);
 assert.equal((await call('dashboard',{},kitchen)).orders.length,0);

 const dine=(await call('createOrder',{outlet:'kuvempunagar',session:session.id,lines:[line],name:'Table guest',mobile:'+91 9988776655',idempotency:'dine-order-123456789'})).order;assert.ok(dine);assert.equal(dine.table_name,'Table 01');
 const profile=(await call('customerDetails',{session:session.id})).profile;assert.equal(profile.saved,true);assert.ok(!JSON.stringify(profile).includes('9988776655'));
 const more=(await call('createOrder',{outlet:'kuvempunagar',session:session.id,lines:[line],idempotency:'dine-more-1234567890'})).order;assert.equal(more.name,'Table guest');assert.equal(more.mobile_masked,'+91 ••••••6655');
 const dPaid=await call('cashPayment',{order:dine.id,amount:200,confirm:true},owner);assert.equal(dPaid.order.token_number,null);
 const history=await call('orderHistory',{search:order.number},owner);assert.equal(history.orders.length,1);assert.ok(!JSON.stringify(history).includes('9876543210'));
 const timeline=await call('orderTimeline',{order:order.id},owner);assert.equal(timeline.order.mobile,'+919876543210');assert.ok(timeline.events.some(e=>e.action==='token_assigned'));
 assert.equal((await call('orderTimeline',{order:order.id},kitchen)).status,400);
 assert.equal((await call('startPayment',{order:order.id},{},c2)).status,400);
 assert.equal((await call('verifyPayment',{order:more.id,payment_id:'pay_fake',signature:'fake'})).status,400);
 assert.equal(sql.prepare('SELECT count(*) n FROM payments').get().n,2);assert.equal(sql.prepare('SELECT count(*) n FROM pos_jobs').get().n,3);
});

test('PDF acceptance flow: verified online payment, token 42, independent POS fallback and customer WhatsApp',async()=>{
 const env=globalThis.TEST_ENV;
 Object.assign(env,{RAZORPAY_KEY_ID:'rzp_test_fixture',RAZORPAY_KEY_SECRET:'fixture-payment-secret',RAZORPAY_WEBHOOK_SECRET:'fixture-webhook-secret',WHATSAPP_APP_SECRET:'fixture-wa-secret',WHATSAPP_VERIFY_TOKEN:'fixture-verify',WHATSAPP_ACCESS_TOKEN:'fixture-wa-token',WHATSAPP_PHONE_NUMBER_ID:'1234567890',WHATSAPP_API_VERSION:'v22.0',WHATSAPP_READY_TEMPLATE:'ready_fixture',WHATSAPP_FALLBACK_TEMPLATE:'fallback_fixture',POS_ADAPTER_URL:'https://pos.example.test/orders',POS_ADAPTER_TOKEN:'fixture-pos-token'});
 const sent=[];let createdProviderOrder='order_fixture123';
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async(url,options={})=>{const u=String(url);if(u==='https://api.razorpay.com/v1/orders')return Response.json({id:createdProviderOrder,amount:20000,currency:'INR'});if(u.startsWith('https://api.razorpay.com/v1/payments/'))return Response.json({id:'pay_fixture123',order_id:createdProviderOrder,amount:20000,currency:'INR',status:'captured'});if(u==='https://pos.example.test/orders')return Response.json({error:'temporary unavailable'},{status:503});if(u.startsWith('https://graph.facebook.com/')){sent.push(JSON.parse(options.body));return Response.json({messages:[{id:'wamid.fixture'+sent.length}]})}throw Error('Unexpected outbound URL: '+u)};
 try{
 assert.equal((await call('saveOutlet',{outlet:'vijayanagar',data:{ordering_enabled:true,closed:false,tax_percent:0,service_percent:0,token_start:42,token_padding:2,token_reset:'daily',online_payments_enabled:true,operational_whatsapp:'+918760590808'}},owner)).ok,true);
 const o=(await call('createOrder',{outlet:'vijayanagar',lines:[line],name:'Rahul',mobile:'9123456789',idempotency:'online-acceptance-12345678'})).order;assert.ok(o);assert.equal(o.token_number,null);
 const start=await call('startPayment',{order:o.id});assert.equal(start.provider_order_id,createdProviderOrder);
 assert.equal((await call('verifyPayment',{order:o.id,payment_id:'pay_fixture123',signature:'bad'})).status,400);assert.equal(sql.prepare('SELECT payment FROM orders WHERE id=?').get(o.id).payment,'Initiated');
 const {createHmac}=await import('node:crypto');const sig=createHmac('sha256',env.RAZORPAY_KEY_SECRET).update(createdProviderOrder+'|pay_fixture123').digest('hex');
 const paid=await call('verifyPayment',{order:o.id,payment_id:'pay_fixture123',signature:sig});assert.equal(paid.order.token_number,'42');assert.equal(paid.order.payment,'Successful');assert.equal(paid.order.id,o.id);assert.equal(paid.order.payment_reference,'pay_fixture123');
 assert.equal(sent.length,1);assert.equal(sent[0].to,'918760590808');assert.equal(sent[0].template.name,'fallback_fixture');
 assert.equal(sql.prepare('SELECT status FROM pos_jobs WHERE order_id=?').get(o.id).status,'Retry scheduled');
 for(const status of ['Accepted','Preparing','Ready for Pickup'])assert.equal((await call('orderStatus',{order:o.id,status},owner)).ok,true);
 assert.equal(sent.length,2);assert.equal(sent[1].to,'919123456789');assert.equal(sent[1].template.name,'ready_fixture');assert.deepEqual(sent[1].template.components[0].parameters.map(x=>x.text),['42','Vijayanagar 2nd Stage',o.number]);
 assert.equal((await call('orderStatus',{order:o.id,status:'Ready for Pickup'},owner)).duplicate,true);assert.equal(sent.length,2);
 const customerOrder=(await call('myOrders')).orders.find(x=>x.id===o.id);assert.equal(customerOrder.token_number,'42');assert.equal(customerOrder.status,'Ready for Pickup');assert.ok(!JSON.stringify(customerOrder).includes('9123456789'));
 const row=sql.prepare('SELECT mobile_encrypted FROM orders WHERE id=?').get(o.id);assert.ok(!row.mobile_encrypted.includes('9123456789'));
 const record=await call('orderTimeline',{order:o.id},owner);assert.equal(record.order.mobile,'+919123456789');assert.equal(record.notifications.length,2);assert.ok(record.notifications.every(n=>n.status==='Sent'));
 // Per-outlet sequence remains independent and duplicate verification consumes no token.
 assert.equal((await call('verifyPayment',{order:o.id,payment_id:'pay_fixture123',signature:sig})).order.token_number,'42');
 assert.equal(sql.prepare("SELECT next FROM token_counters WHERE scope='rajans:vijayanagar'").get().next,43);
 assert.equal(sql.prepare("SELECT next FROM token_counters WHERE scope='rajans:siddhartha'").get().next,2);
 // Global numbering is an explicit owner action.
 assert.equal((await call('saveTokenPolicy',{scope:'global',reset:'never',start:100,padding:3},owner)).ok,true);
 const g=(await call('createOrder',{outlet:'siddhartha',lines:[line],name:'Global guest',mobile:'9988776655',idempotency:'global-sequence-test-123456'})).order;
 const gp=await call('cashPayment',{order:g.id,amount:200,confirm:true},owner);assert.equal(gp.order.token_number,'100');assert.equal(sql.prepare("SELECT period FROM token_assignments WHERE order_id=?").get(g.id).period,'continuous');
 }finally{globalThis.fetch=originalFetch;}
});


test('Daily token reset boundary and signed WhatsApp delivery status',async()=>{
 const env=globalThis.TEST_ENV;
 const mock={name:'test-env',setup(b){b.onResolve({filter:/^cloudflare:workers$/},()=>({path:'test-env',namespace:'mock'}));b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const env=globalThis.TEST_ENV;',loader:'js'}))}};
 await build({entryPoints:['lib/payment-service.ts'],outfile:'/tmp/rajans-payment-service-test.mjs',bundle:true,platform:'node',format:'esm',plugins:[mock]});
 const {tokenPeriod}=await import('file:///tmp/rajans-payment-service-test.mjs');
 assert.equal(tokenPeriod('daily',new Date('2026-09-13T18:29:59Z')),'2026-09-13');assert.equal(tokenPeriod('daily',new Date('2026-09-13T18:30:00Z')),'2026-09-14');assert.equal(tokenPeriod('never',new Date()),'continuous');
 await build({entryPoints:['app/api/hooks/whatsapp/route.ts'],outfile:'/tmp/rajans-wa-hook-test.mjs',bundle:true,platform:'node',format:'esm',plugins:[mock]});
 const {POST:hook}=await import('file:///tmp/rajans-wa-hook-test.mjs');
 const job=sql.prepare("SELECT * FROM notification_jobs WHERE type='Customer ready' AND status='Sent'").get();assert.ok(job);
 const payload=JSON.stringify({entry:[{changes:[{value:{statuses:[{id:job.provider_id,status:'delivered',timestamp:String(Math.floor(Date.now()/1000)),biz_opaque_callback_data:job.id}]}}]}]});
 assert.equal((await hook(new Request('https://test.local/api/hooks/whatsapp',{method:'POST',headers:{'x-hub-signature-256':'bad'},body:payload}))).status,401);
 const {createHmac}=await import('node:crypto');const signed='sha256='+createHmac('sha256',env.WHATSAPP_APP_SECRET).update(payload).digest('hex');
 assert.equal((await hook(new Request('https://test.local/api/hooks/whatsapp',{method:'POST',headers:{'x-hub-signature-256':signed},body:payload}))).status,200);
 assert.equal(sql.prepare('SELECT status FROM notification_jobs WHERE id=?').get(job.id).status,'Delivered');
 assert.equal((await hook(new Request('https://test.local/api/hooks/whatsapp',{method:'POST',headers:{'x-hub-signature-256':signed},body:payload}))).status,200);
});
