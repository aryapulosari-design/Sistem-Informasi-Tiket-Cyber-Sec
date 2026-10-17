-- Forward fix: Auth inserts invite metadata after initial user creation.
-- Keep safe role defaults; public signup is disabled in Auth configuration, not by inspecting insertion-order-dependent fields.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,full_name,email,nim_nip,role)
  values(new.id,left(coalesce(new.raw_user_meta_data->>'full_name','Pengguna Baru'),150),new.email,left(new.raw_user_meta_data->>'nim_nip',50),'pelapor');
  return new;
end; $$;
