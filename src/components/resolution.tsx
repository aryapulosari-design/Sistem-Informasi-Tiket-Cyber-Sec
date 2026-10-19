import type {Ticket} from '@/types';
import {formatDate} from '@/lib/utils';
import {campusSettings} from '@/lib/db/incidents';
export async function Resolution({ticket:t}:{ticket:Ticket}) {
 const campus=await campusSettings();
 return <section className="rounded-3xl border border-transparent bg-muted p-5 space-y-3"><h2 className="font-semibold">Hasil penanganan</h2><p>Respons pertama: {t.first_response_at?formatDate(t.first_response_at,campus.timezone):'Belum ada respons publik petugas'}</p>{t.status==='Selesai'?<><p>Jenis hasil: <strong>{t.resolution_type}</strong></p><p className="whitespace-pre-wrap break-words">{t.resolution_summary}</p><p>Diselesaikan: {formatDate(t.resolved_at||null,campus.timezone)}</p>{t.duplicate_of&&<p>Ditandai sebagai duplikat tiket lain; acuan tercatat pada riwayat petugas.</p>}</>:<p>Belum ada hasil akhir. Riwayat siklus sebelumnya tetap tersimpan.</p>}</section>;
}
