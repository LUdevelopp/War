-- Only active members contribute wins earned since joining. No historical
-- totals, private device identifiers or chat messages are copied into a clan.
create table front.clans(
 tag text primary key check(tag ~ '^[A-Z0-9]{3,5}$'),
 name text not null check(length(name) between 3 and 20 and name ~ '^[[:alnum:] -]+$'),
 emblem int not null check(emblem between 0 and 5),
 created timestamptz not null default now()
);
create table front.members(
 player bigint primary key references front.commanders(id),
 clan text not null references front.clans(tag),
 baseline int not null,
 joined timestamptz not null default now()
);
create index members_by_clan on front.members(clan,joined,player);
alter table front.clans enable row level security;
alter table front.members enable row level security;
revoke all on front.clans,front.members from public,anon,authenticated;

create function public.front_clan(secret text,op text,args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me front.commanders; mine text; roster jsonb; board jsonb; crest int;
 wanted text:=upper(trim(coalesce(args->>'tag','')));
 title text:=trim(args->>'name');
begin
 if secret is null or secret !~ '^[0-9a-f]{64}$' or length(args::text)>240 or
    op not in ('browse','create','join','depart') then raise exception 'request'; end if;
 select * into me from front.commanders where digest=sha256(convert_to(secret,'UTF8')) for update;
 if not found then return '{"new":true}'; end if;
 select clan into mine from front.members where player=me.id;
 if op in ('create','join') then
  if mine is not null then return '{"error":"member"}'; end if;
  if wanted !~ '^[A-Z0-9]{3,5}$' then return '{"error":"tag"}'; end if;
  if op='create' then
   crest:=(args->>'emblem')::int;
   if title is null or length(title) not between 3 and 20 or title !~ '^[[:alnum:] -]+$'
    or title !~ '[[:alnum:]]' or crest is null or crest not between 0 and 5 then return '{"error":"name"}'; end if;
   insert into front.clans(tag,name,emblem) values(wanted,title,crest) on conflict do nothing;
   if not found then return '{"error":"taken"}'; end if;
  else
   perform 1 from front.clans where tag=wanted for update;
   if not found then return '{"error":"missing"}'; end if;
   if (select count(*) from front.members where clan=wanted)>=30 then return '{"error":"full"}'; end if;
  end if;
  insert into front.members(player,clan,baseline) values(me.id,wanted,me.wins);
  mine:=wanted;
 elsif op='depart' and mine is not null and wanted=mine then
  perform 1 from front.clans where tag=mine for update;
  delete from front.members where player=me.id;
  delete from front.clans where tag=mine and not exists(select 1 from front.members where clan=mine);
  mine:=null;wanted:='';
 end if;
 select jsonb_agg(jsonb_build_array(c.nickname,c.wins-a.baseline,c.id=me.id) order by a.joined,a.player)
 into roster from front.members a join front.commanders c on a.player=c.id where a.clan=mine;
 select jsonb_agg(s order by s.score desc,s.tag) into board from
  (select g.tag,g.name,g.emblem,count(*) as total,sum(c.wins-a.baseline) as score
   from front.clans g join front.members a on a.clan=g.tag join front.commanders c on a.player=c.id
   where g.tag=mine or wanted='' or g.tag like left(regexp_replace(wanted,'[^A-Z0-9]','','g'),5)||'%'
   group by g.tag order by (g.tag=mine) desc nulls last,score desc,g.tag limit 31) s;
 return jsonb_build_object('mine',mine,'members',coalesce(roster,'[]'),'board',coalesce(board,'[]'));
end $$;
revoke all on function public.front_clan(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.front_clan(text,text,jsonb) to anon;
