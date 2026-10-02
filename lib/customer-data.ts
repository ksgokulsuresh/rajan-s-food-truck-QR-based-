import {runtime} from './platform';
export function normalizeMobile(value:unknown){if(typeof value!=='string'||value.length>25)throw Error('Enter a valid mobile number.');let n=value.replace(/[\s()-]/g,'');if(/^0[6-9]\d{9}$/.test(n))n=n.slice(1);if(/^[6-9]\d{9}$/.test(n))n='+91'+n;if(/^91[6-9]\d{9}$/.test(n))n='+'+n;if(!/^\+91[6-9]\d{9}$/.test(n))throw Error('Enter a valid 10-digit Indian mobile number, with +91 if preferred.');return n;}
const to64=(bytes:Uint8Array)=>btoa(String.fromCharCode(...bytes));
const from64=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(){if(!runtime.CUSTOMER_DATA_KEY)throw Error('Secure customer details are not configured. Please try again later.');return crypto.subtle.importKey('raw',from64(runtime.CUSTOMER_DATA_KEY),{name:'AES-GCM'},false,['encrypt','decrypt']);}
export async function encryptMobile(n:string){const iv=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(),new TextEncoder().encode(normalizeMobile(n)));return to64(iv)+'.'+to64(new Uint8Array(data));}
export async function decryptMobile(s:string|null){if(!s)return '';const [iv,data]=s.split('.');return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(iv)},await key(),from64(data)));}
export const maskedMobile=(last4:string|null)=>last4?'+91 ••••••'+last4:'Not captured';
export async function signature(secret:string,message:string){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(message)))).map(x=>x.toString(16).padStart(2,'0')).join('');}
export function secureEqual(a:string,b:string){if(a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0;}
