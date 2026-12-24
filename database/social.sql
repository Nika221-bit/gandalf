
-- ---------- Profile pictures and comments ----------
alter table public.profiles add column if not exists avatar bigint; -- when the picture was changed; empty = no picture
alter table public.profiles add column if not exists admin boolean not null default false;
-- To make somebody a moderator:  update public.profiles set admin=true where username='NAME';

create table if not exists public.comments(
  id bigint generated always as identity primary key,
  problem_id text not null check (problem_id ~ '^(math|phys|chem|hist|eng)-[1-9][0-9]{0,3}$'),
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  approved boolean not null default false,
  created_at timestamptz not null default now());
create index if not exists comments_problem on public.comments(problem_id,id desc);
create index if not exists comments_user on public.comments(user_id,created_at);
create table if not exists public.reports(
  comment_id bigint not null references public.comments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key(comment_id,user_id));
create index if not exists reports_user on public.reports(user_id);

-- Nobody touches these two tables directly. Everything goes through the functions below.
alter table public.comments enable row level security;
alter table public.reports enable row level security;
revoke all on public.comments, public.reports from anon, authenticated;

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
  select coalesce((select admin from profiles where id=auth.uid()),false)
$$;
-- "user id?v=time" is the address of a picture; the time makes browsers load a new one.
create or replace function public.picture(p public.profiles) returns text language sql immutable set search_path='' as $$
  select p.id||'?v='||p.avatar
$$;

drop function if exists public.leaderboard();
create function public.leaderboard() returns table(username text, points bigint, solved bigint, picture text)
language sql stable security definer set search_path=public as $$
  select p.username, sum(s.points)::bigint, count(*)::bigint, picture(p)
  from solves s join profiles p on p.id=s.user_id
  group by p.id order by 2 desc, max(s.solved_at) asc limit 50
$$;

-- 20 comments at a time, newest first. A comment that three people reported is hidden until a moderator keeps it.
create or replace function public.problem_comments(p_id text, p_before bigint default null)
returns table(id bigint, username text, picture text, body text, created_at timestamptz, mine boolean, total bigint)
language sql stable security definer set search_path=public as $$
  with seen as (
    select c.* from comments c where c.problem_id=p_id
      and (c.approved or c.user_id=auth.uid() or is_admin() or (select count(*) from reports r where r.comment_id=c.id)<3))
  select c.id, p.username, picture(p), c.body, c.created_at, c.user_id is not distinct from auth.uid(), (select count(*) from seen)
  from seen c join profiles p on p.id=c.user_id
  where p_before is null or c.id<p_before
  order by c.id desc limit 20
$$;

create or replace function public.add_comment(p_id text, p_body text) returns void
language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'not logged in'; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  if (select count(*) from comments where user_id=auth.uid() and created_at>now()-interval '1 minute')>=4
    or (select count(*) from comments where user_id=auth.uid() and created_at>now()-interval '1 day')>=100
  then raise exception 'too fast'; end if;
  insert into comments(problem_id,user_id,body)
    values(p_id,auth.uid(),regexp_replace(btrim(p_body,E' \t\r\n'),E'(\r?\n[ \t]*){3,}',E'\n\n','g'));
end $$;

create or replace function public.delete_comment(p_comment bigint) returns void
language sql security definer set search_path=public as $$
  delete from comments where id=p_comment and (user_id=auth.uid() or is_admin())
$$;

create or replace function public.report_comment(p_comment bigint) returns void
language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'not logged in'; end if;
  insert into reports(comment_id,user_id) select id,auth.uid() from comments where id=p_comment and user_id<>auth.uid()
    on conflict do nothing;
end $$;

-- For moderators: reported comments first, then the newest ones.
create or replace function public.moderation() returns table(id bigint, problem_id text, user_id uuid, username text, picture text, body text, created_at timestamptz, reports bigint)
language sql stable security definer set search_path=public as $$
  select c.id, c.problem_id, c.user_id, p.username, picture(p), c.body, c.created_at,
    case when c.approved then 0 else (select count(*) from reports r where r.comment_id=c.id) end
  from comments c join profiles p on p.id=c.user_id
  where is_admin() order by 8 desc, c.id desc limit 50
$$;
create or replace function public.keep_comment(p_comment bigint) returns void
language sql security definer set search_path=public as $$
  update comments set approved=true where id=p_comment and is_admin()
$$;

-- Called after a picture was uploaded or removed. Moderators can remove the picture of another player.
create or replace function public.set_avatar(p_on boolean, p_user uuid default null) returns bigint
language plpgsql security definer set search_path=public as $$
declare who uuid := coalesce(p_user,auth.uid()); v bigint;
begin
  if auth.uid() is null or (who<>auth.uid() and (p_on or not is_admin())) then raise exception 'not allowed'; end if;
  update profiles set avatar=case when p_on then (extract(epoch from clock_timestamp())*1000)::bigint end where id=who returning avatar into v;
  return v;
end $$;

revoke execute on function public.is_admin(), public.picture(public.profiles), public.leaderboard(), public.problem_comments(text,bigint), public.add_comment(text,text),
  public.delete_comment(bigint), public.report_comment(bigint), public.moderation(), public.keep_comment(bigint), public.set_avatar(boolean,uuid) from public, anon, authenticated;
grant execute on function public.leaderboard(), public.problem_comments(text,bigint) to anon, authenticated;
grant execute on function public.is_admin(), public.add_comment(text,text), public.delete_comment(bigint), public.report_comment(bigint),
  public.moderation(), public.keep_comment(bigint), public.set_avatar(boolean,uuid) to authenticated;

-- One small picture per player. The file is named after the player's id, and only that player can write it.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('avatars','avatars',true,204800,array['image/jpeg'])
on conflict (id) do update set public=true, file_size_limit=204800, allowed_mime_types=array['image/jpeg'];
drop policy if exists avatar_add on storage.objects;
drop policy if exists avatar_see on storage.objects;
drop policy if exists avatar_change on storage.objects;
drop policy if exists avatar_remove on storage.objects;
create policy avatar_add on storage.objects for insert to authenticated with check (bucket_id='avatars' and name=(select auth.uid())::text);
create policy avatar_see on storage.objects for select to authenticated using (bucket_id='avatars' and (name=(select auth.uid())::text or (select public.is_admin())));
create policy avatar_change on storage.objects for update to authenticated using (bucket_id='avatars' and name=(select auth.uid())::text) with check (bucket_id='avatars' and name=(select auth.uid())::text);
create policy avatar_remove on storage.objects for delete to authenticated using (bucket_id='avatars' and (name=(select auth.uid())::text or (select public.is_admin())));
