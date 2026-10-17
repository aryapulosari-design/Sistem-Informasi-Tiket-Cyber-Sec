-- Defense in depth: do not provision profiles through public signup, even if the
-- external Auth dashboard's public signup switch was accidentally left enabled.
-- app_metadata is writable only by trusted Auth administration, not user metadata.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.invited_at is null and coalesce(new.raw_app_meta_data->>'csirt_provisioned','false')<>'true' then
    raise exception 'INVITATION_REQUIRED' using errcode='42501';
  end if;
  insert into public.profiles(id,full_name,email,nim_nip,role)
  values(new.id,left(coalesce(new.raw_user_meta_data->>'full_name','Pengguna Baru'),150),new.email,left(new.raw_user_meta_data->>'nim_nip',50),'pelapor');
  return new;
end; $$;
