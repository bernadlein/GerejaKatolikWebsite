begin;

-- Roles are provisioned by an operator through SQL; Auth users cannot grant themselves access.
create table public.parish_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);
alter table public.parish_staff enable row level security;
revoke all on public.parish_staff from anon, authenticated;
grant select on public.parish_staff to authenticated;
create policy staff_read_own on public.parish_staff for select to authenticated using (user_id = (select auth.uid()));

create table public.parish_content (
  module text not null check (module in ('mass','announcements','bulletins','events','communities','sacraments','profile','liturgy','gallery')),
  key text not null check (char_length(key) between 1 and 120),
  title text not null check (char_length(title) between 1 and 200),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 150000),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (module, key),
  check (module <> 'profile' or key = 'parish'),
  check (module not in ('events','communities','sacraments') or (payload ? 'slug' and key = payload->>'slug')),
  check (module <> 'liturgy' or (payload ? 'date' and key = payload->>'date'))
);
create index parish_content_public_idx on public.parish_content (module, key) where published;
create index parish_content_admin_idx on public.parish_content (module, published, updated_at desc);
alter table public.parish_content enable row level security;
revoke all on public.parish_content from anon, authenticated;
grant select on public.parish_content to anon, authenticated;
grant insert, update, delete on public.parish_content to authenticated;
create policy content_public_read on public.parish_content for select to anon, authenticated using (published);
create policy content_staff_read on public.parish_content for select to authenticated using (exists (select 1 from public.parish_staff where user_id = (select auth.uid())));
create policy content_staff_insert on public.parish_content for insert to authenticated with check (exists (select 1 from public.parish_staff where user_id = (select auth.uid())));
create policy content_staff_update on public.parish_content for update to authenticated using (exists (select 1 from public.parish_staff where user_id = (select auth.uid()))) with check (exists (select 1 from public.parish_staff where user_id = (select auth.uid())));
create policy content_admin_delete on public.parish_content for delete to authenticated using (exists (select 1 from public.parish_staff where user_id = (select auth.uid()) and role = 'admin'));

create or replace function public.parish_touch_content() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.module <> old.module or new.key <> old.key then raise exception 'Content identity is immutable'; end if;
  new.created_at := old.created_at;
  new.updated_at := clock_timestamp();
  return new;
end $$;
create trigger parish_content_touch before update on public.parish_content for each row execute function public.parish_touch_content();

-- Audit metadata only; never log passwords, tokens, or unpublished document bodies.
create table public.parish_content_audit (
  id bigint generated always as identity primary key,
  actor uuid,
  module text not null,
  content_key text not null,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  at timestamptz not null default now()
);
alter table public.parish_content_audit enable row level security;
revoke all on public.parish_content_audit from anon, authenticated;
grant select on public.parish_content_audit to authenticated;
create policy audit_admin_read on public.parish_content_audit for select to authenticated using (exists (select 1 from public.parish_staff where user_id = (select auth.uid()) and role = 'admin'));
create or replace function public.parish_audit_content() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.parish_content_audit(actor,module,content_key,action) values (auth.uid(),coalesce(new.module,old.module),coalesce(new.key,old.key),tg_op);
  return null;
end $$;
revoke execute on function public.parish_audit_content() from public, anon, authenticated;
create trigger parish_content_audit after insert or update or delete on public.parish_content for each row execute function public.parish_audit_content();

-- Public file bucket: only non-sensitive, publication-approved assets.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('parish-media','parish-media',true,10485760,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
create policy parish_media_staff_upload on storage.objects for insert to authenticated with check (bucket_id = 'parish-media' and exists (select 1 from public.parish_staff where user_id = (select auth.uid())));
create policy parish_media_staff_read on storage.objects for select to authenticated using (bucket_id = 'parish-media' and exists (select 1 from public.parish_staff where user_id = (select auth.uid())));
commit;
