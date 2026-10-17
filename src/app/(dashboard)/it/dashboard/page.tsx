import {redirect} from 'next/navigation';import {requirePageActor} from '@/lib/authorization';import {Queue} from '@/components/queue';
export default async function ItDashboard({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {const actor=await requirePageActor();if(actor.role==='pelapor')redirect('/lapor/dashboard');return <Queue query={await searchParams}/>;}
