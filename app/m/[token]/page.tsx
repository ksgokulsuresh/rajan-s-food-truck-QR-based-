import Customer from '../../customer';
export default async function Page({params}:{params:Promise<{token:string}>}){const {token}=await params;return <Customer qrToken={token}/>}
