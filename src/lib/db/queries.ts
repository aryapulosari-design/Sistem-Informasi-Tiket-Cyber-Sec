import {getServerSupabase,isDemoMode} from '../supabase/client';
import * as demo from '../demo/store';
import {databaseFailure} from './incidents';
// All business mutations use intent-specific RPCs; legacy generic write helpers removed.
export async function getUnreadNotificationCount(userId:string):Promise<number> {
 if(isDemoMode)return demo.countUnreadNotifications(userId);
 const {count,error}=await (await getServerSupabase()).from('notifications').select('id',{count:'exact',head:true}).eq('user_id',userId).eq('is_read',false);
 databaseFailure(error);return count||0;
}
