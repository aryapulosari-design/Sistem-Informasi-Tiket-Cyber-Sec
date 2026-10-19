import {requirePageActor} from '@/lib/authorization';
import {Queue} from '@/components/queue';
export default async function Reports({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
 await requirePageActor();return <Queue query={await searchParams} own/>;
}
