import {runtime,all} from '@/lib/platform';
import {secureEqual} from '@/lib/customer-data';
import {dispatchNotifications} from '@/lib/notifications';
import {processPOS} from '@/lib/payment-service';
export async function POST(req:Request){if(!runtime.JOBS_SECRET||!secureEqual(req.headers.get('authorization')||'','Bearer '+runtime.JOBS_SECRET))return new Response('Unauthorized',{status:401});for(const j of await all("SELECT order_id FROM pos_jobs WHERE status IN ('Pending','Retry scheduled','Syncing') AND attempts<5 ORDER BY created_at LIMIT 8"))await processPOS(j.order_id);await dispatchNotifications();return Response.json({ok:true})}
