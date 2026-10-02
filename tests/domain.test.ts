import {test} from 'node:test';
import assert from 'node:assert/strict';
// @ts-ignore Node strip-types requires explicit TypeScript extensions.
import {menu,quote} from '../lib/menu.ts';
// @ts-ignore Node strip-types requires explicit TypeScript extensions.
import {can,assertOrderTransition} from '../lib/policy.ts';
const base={key:'test',id:menu[0].id,qty:2,variant:'Half',addons:['Extra spicy'],instructions:'No onion'};
test('Canonical menu prices override client-supplied totals',()=>{const q=quote([{...base,price:1,total:1} as any],menu,5,0);assert.equal(q.subtotal,420);assert.equal(q.tax,21);assert.equal(q.total,441);});
test('Invalid quantities, variants and duplicate addons fail closed',()=>{for(const x of [{...base,qty:-1},{...base,qty:1.5},{...base,variant:'Fake'},{...base,addons:['Extra spicy','Extra spicy']},{...base,addons:['Free cheese']}])assert.throws(()=>quote([x],menu));});
test('Sold-out items cannot be ordered',()=>{assert.throws(()=>quote([base],menu.map(i=>i.id===base.id?{...i,available:false}:i)),/no longer available/)});
test('Owner, staff and customer authorization boundaries',()=>{assert.throws(()=>can(null,['Owner']));assert.throws(()=>can({role:'Kitchen',outlets:['siddhartha']},['Kitchen'],'kuvempunagar'));assert.throws(()=>can({role:'Kitchen',outlets:['siddhartha']},['Cashier'],'siddhartha'));can({role:'Kitchen',outlets:['siddhartha']},['Kitchen'],'siddhartha');can({role:'Owner',outlets:[]},['Owner'],'kuvempunagar')});
test('Pickup requires exact next status and verified payment plus correct code',()=>{const o={mode:'Pickup',status:'Ready for Pickup',payment:'Initiated',pickup_code:'123456'};assert.throws(()=>assertOrderTransition(o,'Collected','123456'),/Payment/);assert.throws(()=>assertOrderTransition({...o,payment:'Successful'},'Collected','000000'),/Invalid pickup/);assertOrderTransition({...o,payment:'Successful'},'Collected','123456');assert.throws(()=>assertOrderTransition({...o,status:'Pending'},'Ready for Pickup'));assert.throws(()=>assertOrderTransition({...o,status:'Unknown'},'Pending'));});
test('Pickup and dine-in have distinct terminal states',()=>{assertOrderTransition({mode:'Dine-in',status:'Ready'},'Served');assert.throws(()=>assertOrderTransition({mode:'Dine-in',status:'Ready',payment:'Successful',pickup_code:'123456'},'Collected','123456'));assert.throws(()=>assertOrderTransition({mode:'Pickup',status:'Ready for Pickup',payment:'Successful'},'Served'));});
test('Menu includes all supplied food and beverage dishes',()=>{assert.equal(menu.length,66);assert.equal(menu.find(i=>i.name==='Mushroom momos')?.price,100);assert.equal(menu.find(i=>i.name==='Butter chicken momos')?.diet,'nonveg');assert.equal(menu.find(i=>i.name==='Paneer shawarma')?.diet,'veg');});
