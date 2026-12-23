-- Paste all of this into Supabase > SQL Editor and press Run. Safe to run again.
create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'));
create unique index if not exists profiles_username on public.profiles(lower(username));

create table if not exists public.answers(
  problem_id text primary key, kind text not null, num double precision, tol double precision,
  choice int, accepted text[], points int not null);

create table if not exists public.solves(
  user_id uuid not null references auth.users(id) on delete cascade,
  problem_id text not null references public.answers(problem_id) on delete cascade,
  points int not null, solved_at timestamptz not null default now(),
  primary key(user_id,problem_id));

-- Row level security: visitors cannot read answers or write scores directly.
alter table public.profiles enable row level security;
alter table public.answers enable row level security;
alter table public.solves enable row level security;
drop policy if exists own_profile on public.profiles;
create policy own_profile on public.profiles for select to authenticated using (id=auth.uid());
drop policy if exists own_solves on public.solves;
create policy own_solves on public.solves for select to authenticated using (user_id=auth.uid());
revoke all on public.profiles, public.answers, public.solves from anon, authenticated;
grant select on public.profiles, public.solves to authenticated;

create or replace function public.new_profile() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into profiles(id,username) values(new.id,new.raw_user_meta_data->>'username');
  return new;
end $$;
drop trigger if exists on_signup on auth.users;
create trigger on_signup after insert on auth.users for each row execute function public.new_profile();

create or replace function public.clean(s text) returns text language sql immutable set search_path='' as $$
  select btrim(regexp_replace(regexp_replace(replace(lower(s),'₂','2'),'[.,!?;:"''()]','','g'),'\s+',' ','g'))
$$;

-- The only way to earn points: the database checks the answer itself.
create or replace function public.submit_answer(p_id text, p_answer text) returns boolean
language plpgsql security definer set search_path=public as $$
declare a answers; ok boolean;
begin
  if auth.uid() is null then raise exception 'not logged in'; end if;
  select * into a from answers where problem_id=p_id;
  if not found then raise exception 'unknown problem'; end if;
  if a.kind='num' then ok := abs(p_answer::double precision - a.num) <= a.tol;
  elsif a.kind='mc' then ok := p_answer::int = a.choice;
  else ok := exists(select 1 from unnest(a.accepted) w where clean(w)=clean(p_answer));
  end if;
  if ok then
    insert into solves(user_id,problem_id,points) values(auth.uid(),p_id,a.points) on conflict do nothing;
  end if;
  return coalesce(ok,false);
end $$;

create or replace function public.leaderboard() returns table(username text, points bigint, solved bigint)
language sql stable security definer set search_path=public as $$
  select p.username, sum(s.points)::bigint, count(*)::bigint
  from solves s join profiles p on p.id=s.user_id
  group by p.id, p.username order by 2 desc, max(s.solved_at) asc limit 50
$$;

revoke execute on function public.submit_answer(text,text), public.leaderboard(), public.new_profile() from public, anon, authenticated;
grant execute on function public.submit_answer(text,text) to authenticated;
grant execute on function public.leaderboard() to anon, authenticated;

insert into public.answers(problem_id,kind,num,tol,choice,accepted,points) values
('math-1','num',5,0.001,null,null,1),
('math-2','num',5050,0.001,null,null,1),
('math-3','num',3,0.001,null,null,2),
('math-4','num',0.5,0.001,null,null,2),
('math-5','num',12,0.001,null,null,2),
('math-6','num',7,0.001,null,null,3),
('math-7','text',null,null,null,array['hypotenuse','the hypotenuse','ჰიპოტენუზა'],1),
('phys-1','num',20,0.001,null,null,1),
('phys-2','num',10,0.001,null,null,1),
('phys-3','num',2,0.001,null,null,1),
('phys-4','num',45,0.001,null,null,2),
('phys-5','num',100,0.001,null,null,2),
('phys-6','num',2.4,0.001,null,null,3),
('phys-7','text',null,null,null,array['newton','the newton','newtons','ნიუტონი'],1),
('chem-1','mc',null,null,1,null,1),
('chem-2','num',18,0.001,null,null,1),
('chem-3','mc',null,null,2,null,1),
('chem-4','num',2,0.001,null,null,2),
('chem-5','num',0.5,0.001,null,null,2),
('chem-6','num',2,0.001,null,null,3),
('chem-7','text',null,null,null,array['carbon dioxide','co2','ნახშირორჟანგი','ნახშირბადის დიოქსიდი'],1),
('hist-1','num',1969,0,null,null,1),
('hist-2','mc',null,null,0,null,1),
('hist-3','num',1121,0,null,null,2),
('hist-4','num',1453,0,null,null,2),
('hist-5','mc',null,null,2,null,2),
('hist-6','num',1215,0,null,null,3),
('hist-7','text',null,null,null,array['vakhtang gorgasali','vakhtang','vakhtang i','vakhtang i gorgasali','king vakhtang','king vakhtang gorgasali','ვახტანგ გორგასალი','ვახტანგი','ვახტანგ','ვახტანგ i გორგასალი','მეფე ვახტანგ გორგასალი'],1)
on conflict (problem_id) do update set kind=excluded.kind, num=excluded.num, tol=excluded.tol,
  choice=excluded.choice, accepted=excluded.accepted, points=excluded.points;
