import {getServerSupabase} from '@/lib/supabase/server';
import {databaseFailure} from '@/lib/db/incidents';
import {uploadEvidenceAction} from '@/app/actions/evidence';
import {ActionForm} from '@/components/ui/action-form';
export async function Evidence({id,canUpload=true}:{id:string;canUpload?:boolean}) {
  const {data,error}=await (await getServerSupabase()).from('ticket_attachments').select('id,state,size_bytes').eq('ticket_id',id).order('created_at');databaseFailure(error);
  return <section className="rounded-3xl border border-transparent bg-muted p-5 space-y-4"><h2 className="font-semibold">Lampiran privat</h2>
    <ul className="space-y-2">{data?.map((a,i)=><li key={a.id}>{a.state==='finalized'?<a className="text-foreground underline" href={`/api/evidence/${a.id}`} target="_blank" rel="noreferrer">Buka bukti {i+1} ({Math.ceil(a.size_bytes/1024)} KiB)</a>:<span>Lampiran {i+1}: {a.state==='pending'?'menunggu unggah/finalisasi; kirim ulang gambar yang sama':'menunggu pembersihan'}</span>}</li>)}</ul>
    {!data?.length&&<p>Belum ada lampiran.</p>}
    {canUpload&&<ActionForm action={uploadEvidenceAction} submitLabel="Unggah bukti" resetAfterSuccess>
      <input type="hidden" name="ticket_id" value={id}/><input type="hidden" name="request_key" value={crypto.randomUUID()}/>
      <label htmlFor="evidence" className="block">Lampiran gambar susulan</label><input id="evidence" name="evidence" type="file" accept=".jpg,.jpeg,.png,.webp" required className="block max-w-full"/>
      <p className="text-sm text-muted-foreground">JPEG, PNG, WebP statis; maksimal 5 MiB dan 25 megapiksel. Maksimal 10 lampiran/50 MiB per tiket.</p>
    </ActionForm>}
  </section>;
}
