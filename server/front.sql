create schema if not exists front;
revoke all on schema front from public, anon, authenticated;
create table front.commanders(
 id bigint generated always as identity primary key,
 digest bytea unique not null, nickname text not null, faction int not null check(faction between 0 and 2),
 wins int not null default 0, losses int not null default 0, room text,
 changed timestamptz not null default now()
);
create table front.zones(id int primary key, faction int, battles int not null default 0);
insert into front.zones(id) select generate_series(0,8);
create table front.matches(
 code text primary key, zone int references front.zones not null, listed boolean not null,
 host bigint references front.commanders not null, guest bigint references front.commanders,
 created timestamptz not null default now(), started timestamptz,
 result int, tick int not null default 0, hp int[] not null default '{450,450}',
 energy int[] not null default '{8,8}', troops jsonb not null default '[]', serial int not null default 0,
 seen timestamptz[] not null default array[now(),now()]
);
create index open_rooms on front.matches(created) where result is null and guest is null;
alter table front.commanders enable row level security;
alter table front.matches enable row level security;
alter table front.zones enable row level security;

-- A one-second authoritative simulation. Each unit is [id,side,lane,type,x,hp,max,target].
create or replace function front.advance(m front.matches) returns front.matches
language plpgsql set search_path='' as $$
declare
 a int[][]; damage int[]; n int; i int; j int; k int; pos int; dist int;
 target int; side int; dir int; hit int; next_units jsonb; step int;
 until_tick int := least(90,floor(extract(epoch from (now()-m.started)))::int);
begin
 if m.result is not null or m.started is null then return m; end if;
 while m.tick<until_tick loop
  m.tick:=m.tick+1;
  m.energy:=array[least(10,m.energy[1]+1),least(10,m.energy[2]+1)];
  n:=jsonb_array_length(m.troops);
  if n>0 then
   a:=array(select array(select jsonb_array_elements_text(value)::int) from jsonb_array_elements(m.troops));
   damage:=array_fill(0,array[n]);
   for i in 1..n loop
    side:=a[i][2]; dir:=3-2*side; pos:=a[i][5]; k:=a[i][4]+1;
    target:=0; dist:=case side when 1 then 96-pos else pos-4 end;
    step:=(array[9,6,10])[k];
    for j in 1..n loop
     if a[j][3]<>a[i][3] or j=i then continue; end if;
     if a[j][2]=side then
      if (a[j][5]-pos)*dir>0 then step:=least(step,greatest(0,(a[j][5]-pos)*dir-5)); end if;
     elsif (a[j][5]-pos)*dir<dist then
      target:=j; dist:=(a[j][5]-pos)*dir;
     end if;
    end loop;
    a[i][8]:=-1;
    if dist<=(array[11,14,20])[k] then
     hit:=(array[20,32,31])[k];
     if target=0 then
      m.hp[3-side]:=greatest(0,m.hp[3-side]-hit); a[i][8]:=0;
     else
      if a[target][4]=mod(k+1,3) then hit:=hit*3/2; end if;
      damage[target]:=damage[target]+hit; a[i][8]:=a[target][1];
     end if;
    else
     a[i][5]:=pos+dir*least(step,dist-6);
    end if;
   end loop;
   next_units:='[]';
   for i in 1..n loop
    a[i][6]:=a[i][6]-damage[i];
    if a[i][6]>0 then next_units:=next_units||to_jsonb(a[i:i][1:8]); end if;
   end loop;
   m.troops:=next_units;
  end if;
  if least(m.hp[1],m.hp[2])=0 or m.tick=90 then
   m.result:=case when m.hp[1]>m.hp[2] then 1 when m.hp[1]<m.hp[2] then 2 else 0 end;
   exit;
  end if;
 end loop;
 return m;
end $$;

-- Only the RPC is accessible to the game. The high-entropy device key never leaves the client except over HTTPS to this RPC.
create or replace function public.front_v2(secret text, op text, args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me front.commanders; rival front.commanders; m front.matches; side int; zone_id int;
 k int; lane int; cost int; health int; winner bigint; msg text; was_open boolean;
 nick text:=left(regexp_replace(coalesce(args->>'name',''),'[^[:alnum:] _-]','','g'),12);
 faction_id int; token bytea;
begin
 if secret is null or secret !~ '^[0-9a-f]{64}$' or length(args::text)>500 then raise exception 'request'; end if;
 token:=sha256(convert_to(secret,'UTF8'));
 -- Serialize room creation, not the live simulation.
 if op in ('quick','create','join') then perform pg_advisory_xact_lock(726091); end if;
 select * into me from front.commanders where digest=token;
 if op='enlist' and me.id is null then
  faction_id:=(args->>'faction')::int;
  if length(trim(nick))<1 then return '{"error":"name"}'; end if;
  insert into front.commanders(digest,nickname,faction) values(token,nick,faction_id) returning * into me;
 end if;
 if me.id is null then return '{"new":true}'; end if;
 if op='world' or op='enlist' then
  return jsonb_build_object('name',me.nickname,'faction',me.faction,'wins',me.wins,'losses',me.losses,'room',me.room,
   'zones',(select jsonb_agg(faction order by id) from front.zones),
   'leaders',(select coalesce(jsonb_agg(jsonb_build_array(nickname,wins,faction)),'[]') from
    (select nickname,wins,faction from front.commanders where wins>0 order by wins desc,id limit 10) s),
   'members',(select count(*) from front.commanders where faction=me.faction));
 end if;
 if op in ('quick','create','join') then
  if me.room is not null then
   select * into m from front.matches where code=me.room and result is null for update;
   if found and m.created>now()-interval '5 min' and (m.started is not null or m.created>now()-interval '2 min') then
    return jsonb_build_object('code',m.code);
   end if;
  end if;
  delete from front.matches where created<now()-interval '1 day';
  if op='join' then
   select * into m from front.matches where code=upper(args->>'code') and guest is null and result is null and created>now()-interval '2 min' for update;
   if not found or m.host=me.id then return '{"error":"missing"}'; end if;
  elsif op='quick' then
   select * into m from front.matches where listed and guest is null and host<>me.id and result is null and created>now()-interval '2 min'
     order by created limit 1 for update;
  else m.code:=null;
  end if;
  if m.code is null then
   zone_id:=(args->>'zone')::int;
   insert into front.matches(code,zone,listed,host) values(upper(left(replace(gen_random_uuid()::text,'-',''),8)),zone_id,op='quick',me.id) returning * into m;
  else
   update front.matches set guest=me.id,started=now()+interval '3 seconds',seen=array[now(),now()] where code=m.code returning * into m;
  end if;
  update front.commanders set room=m.code where id=me.id;
  return jsonb_build_object('code',m.code);
 end if;
 if op not in ('poll','move','leave') then raise exception 'operation'; end if;
 select * into m from front.matches where code=args->>'code' and (host=me.id or guest=me.id) for update;
 if not found then
  update front.commanders set room=null where id=me.id and room=args->>'code';
  return '{"error":"missing"}';
 end if;
 side:=case when m.host=me.id then 1 else 2 end;
 if m.guest is null then
  if op='leave' or m.created<now()-interval '2 min' or m.result is not null then
   update front.matches set result=0 where code=m.code;
   update front.commanders set room=null where id=me.id and room=m.code;
   return '{"error":"closed"}';
  end if;
  return jsonb_build_object('waiting',true,'listed',m.listed,'zone',m.zone);
 end if;
 select * into rival from front.commanders where id=case side when 1 then m.guest else m.host end;
 was_open:=m.result is null;
 if was_open then
  if greatest(m.seen[1],m.seen[2])<now()-interval '22 seconds' then m.result:=0;
  elsif m.seen[3-side]<now()-interval '22 seconds' then m.result:=side;
  elsif m.seen[side]<now()-interval '22 seconds' then m.result:=3-side;
  else m:=front.advance(m); end if;
  m.seen[side]:=now();
  if op='leave' and m.result is null then m.result:=3-side; end if;
  if m.result is not null then
   if m.result>0 then
    winner:=case when m.result=1 then m.host else m.guest end;
    update front.commanders set wins=wins+(id=winner)::int,losses=losses+(id<>winner)::int where id in (m.host,m.guest);
    update front.zones set faction=(select faction from front.commanders where id=winner),battles=battles+1 where id=m.zone;
   end if;
   update front.commanders set room=null where id in (m.host,m.guest) and room=m.code;
  elsif op='move' and now()>=m.started then
   k:=(args->>'kind')::int; lane:=(args->>'lane')::int;
   if k is null or lane is null or k not between 0 and 2 or lane not between 0 and 2 then raise exception 'move'; end if;
   cost:=(array[2,4,5])[k+1]; health:=(array[70,210,105])[k+1];
   if m.energy[side]<cost then msg:='energy';
   elsif exists(select 1 from jsonb_array_elements(m.troops) u where (u->>1)::int=side and (u->>2)::int=lane and abs((u->>4)::int-(case side when 1 then 5 else 95 end))<5) then msg:='busy';
   else
    m.energy[side]:=m.energy[side]-cost; m.serial:=m.serial+1;
    m.troops:=m.troops||jsonb_build_array(jsonb_build_array(m.serial,side,lane,k,case side when 1 then 5 else 95 end,health,health,-1));
   end if;
  end if;
  update front.matches set result=m.result,hp=m.hp,tick=m.tick,energy=m.energy,troops=m.troops,serial=m.serial,seen=m.seen where code=m.code;
 end if;
 return jsonb_build_object('zone',m.zone,'side',side,'opponent',rival.nickname,'tick',m.tick,'hp',m.hp,'energy',m.energy[side],
  'units',m.troops,'result',m.result,'msg',msg,'countdown',greatest(0,ceil(extract(epoch from (m.started-now())))));
end $$;
revoke all on function public.front_v2(text,text,jsonb) from public,authenticated,anon;
grant execute on function public.front_v2(text,text,jsonb) to anon;
