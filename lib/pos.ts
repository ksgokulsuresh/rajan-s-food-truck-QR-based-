/** Provider adapter boundary. No undocumented Petpooja capability is assumed. */
export type CanonicalOrder={id:string;outlet:string;items:unknown[];total:number};
export interface POSAdapter {
 capabilities():{createOrder:boolean;menuSync:boolean;paymentSync:boolean};
 createOrder(order:CanonicalOrder,idempotencyKey:string):Promise<{externalOrderId:string}>;
}
export class PetpoojaPendingApproval implements POSAdapter {
 capabilities(){return {createOrder:false,menuSync:false,paymentSync:false}}
 async createOrder(_order:CanonicalOrder,_idempotencyKey:string):Promise<{externalOrderId:string}>{throw new Error('Petpooja approval, official documentation and credentials are required. Canonical order is retained.');}
}
