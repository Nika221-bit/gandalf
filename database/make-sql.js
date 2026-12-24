// Rebuilds setup.sql from ../problems.js and ../questions. Run after adding questions:  node make-sql.js
const fs=require("fs"), path=require("path");
const files=["problems","questions/add","questions/math","questions/physics","questions/chemistry","questions/history","questions/english",
  ...["math","physics","chemistry","history","english"].map(s=>`questions/${s}-more`)];
const list=new Function(files.map(f=>fs.readFileSync(path.join(__dirname,"..",f+".js"),"utf8")).join("\n")+"\nreturn PROBLEMS")();
const q=s=>"'"+String(s).replace(/'/g,"''")+"'";
const rows=list.filter(p=>p.type!=="essay").map(p=>{
  const num=p.type==="num"?p.ans:"null", tol=p.type==="num"?(p.tol??0.001):"null", choice=p.type==="mc"?p.ans:"null";
  const words=p.type==="text"?"array["+[...new Set([...p.en[4],...p.ka[4]])].map(q).join(",")+"]":"null";
  return `(${q(p.id)},${q(p.type)},${num},${tol},${choice},${words},${p.level})`;
});
fs.writeFileSync(path.join(__dirname,"setup.sql"),`-- Paste all of this into Supabase > SQL Editor and press Run. Safe to run again.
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
  select btrim(regexp_replace(regexp_replace(replace(lower(s),'₂','2'),'[.,!?;:"''()]','','g'),'\\s+',' ','g'))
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
${rows.join(",\n")}
on conflict (problem_id) do update set kind=excluded.kind, num=excluded.num, tol=excluded.tol,
  choice=excluded.choice, accepted=excluded.accepted, points=excluded.points;
`);
console.log(rows.length+" questions written to setup.sql");
