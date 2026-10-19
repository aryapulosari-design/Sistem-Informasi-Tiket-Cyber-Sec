import {requirePageActor} from '@/lib/authorization';
import {Queue} from '@/components/queue';
export default async function Statistics({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
 await requirePageActor('admin');return <Queue query={await searchParams} admin summary/>;
}
