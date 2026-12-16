-- Server-only RPC to update the visitor password hash securely using pgcrypto bcrypt.
-- Restricted exclusively to service_role (never callable by anon or authenticated).

create or replace function public.set_site_password(new_password text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if trim(coalesce(new_password, '')) = '' then
    raise exception 'Password cannot be empty';
  end if;

  update public.site_settings
  set password_hash = crypt(lower(trim(new_password)), gen_salt('bf'))
  where id is not null;
end;
$$;

revoke all on function public.set_site_password(text) from public, anon, authenticated;
grant execute on function public.set_site_password(text) to service_role;
