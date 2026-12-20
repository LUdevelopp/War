-- Existing rooms retain the original rules until they finish.
alter table front.matches add column sortie jsonb[];

-- One row lock in front_v2 serializes both players. The client never supplies
-- damage, rewards or cards. Bonus taps are batched to avoid a call per frame.
create function front.air_move(m front.matches, s int, args jsonb) returns front.matches
language plpgsql set search_path='' as $$
declare
 a jsonb:=m.sortie[s]; d jsonb:=m.sortie[3-s];
 turn_no int:=(a->>'turn')::int;
 stamp bigint:=floor(extract(epoch from (now()-m.started))*1000);
 since_bonus bigint:=stamp-(a->>'bonus')::bigint;
 boost int; aim int; cards int[]; sym int; hits int:=0; hit int; cash int:=0;
 luck int:=(a->>'luck')::int; dry int:=(a->>'dry')::int;
 guard int:=(a->>'guard')::int; energy int:=0;
 shot jsonb; ms int; prev int:=-75; idx int; scopes int[]:='{}';
begin
 if (args->>'turn')::int is distinct from turn_no or stamp<0 then return m; end if;
 if args->>'action'='collect' then
  if since_bonus is null or since_bonus>20000 or jsonb_typeof(args->'shots') is distinct from 'array' then return m; end if;
  for shot in select value from jsonb_array_elements(args->'shots') loop
   ms:=(shot->>0)::int; idx:=(shot->>1)::int;
   if ms is null or idx is null or ms<prev+75 or ms>=7500 or ms>since_bonus or
    ms between 2000 and 3199 or ms between 5000 and 5999 then continue; end if;
   if cardinality(scopes)<3 then
    if idx not between 0 and 2 or idx=any(scopes) then continue; end if;
    scopes:=array_append(scopes,idx);
   elsif idx<>3 then continue;
   end if;
   hits:=hits+1;prev:=ms;
   exit when hits=15;
  end loop;
  hit:=hits*55;cash:=hits*4;
  a:=(a-'bonus')||jsonb_build_object('bonusHit',hit);
 else
  boost:=(args->>'mult')::int;aim:=(args->>'target')::int;
  if since_bonus<=20000 or stamp-coalesce((a->>'last')::bigint,-1000)<850 or
   boost is null or boost not in (1,2,5,10,50) or boost>m.energy[s] or
   aim is null or aim not between 0 and 2 or aim=turn_no%3 then return m; end if;
  turn_no:=turn_no+1;dry:=dry+1;
  cards:='{}';
  for i in 1..3 loop
   sym:=case when dry>=6 then 0 else (array[0,0,0,1,1,2,2,3,3,4,5,6])[1+floor(random()*12)::int] end;
   cards:=array_append(cards,sym);
   case sym when 0 then hits:=hits+1; when 1 then guard:=least(3,guard+1);
    when 2 then luck:=luck+1;when 3 then cash:=cash+3*boost;when 4 then cash:=cash+7*boost;
    when 5 then energy:=energy+5;when 6 then hits:=hits+1; end case;
  end loop;
  m.energy[s]:=least(50,m.energy[s]-boost+energy);
  hit:=round((34+hits*63+case when hits=2 then 38 else 0 end)*sqrt(boost)*case when aim=turn_no%3 then 1.25 else 1 end);
  if (d->>'guard')::int>0 then
   d:=d||jsonb_build_object('guard',(d->>'guard')::int-1);
   hit:=0;
  end if;
  a:=a-'bonus'-'bonusHit';
  if cards=array[0,0,0] or luck>=6 then
   if luck>=6 then luck:=luck-6; end if;
   dry:=0;a:=a||jsonb_build_object('bonus',stamp);
  end if;
  a:=a||jsonb_build_object('last',stamp,'turn',turn_no,'target',aim,'mult',boost,'cards',cards,
     'hit',hit,'dry',dry,'guard',guard,'luck',luck);
 end if;
 m.hp[3-s]:=greatest(0,m.hp[3-s]-hit);
 m.sortie[s]:=a||jsonb_build_object('loot',least(120,(a->>'loot')::int+cash));
 m.sortie[3-s]:=d;
 return m;
end $$;
revoke all on function front.air_move(front.matches,int,jsonb) from public,anon,authenticated;

create or replace function public.front_v2(secret text, op text, args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me front.commanders; rival front.commanders; m front.matches; side int; zone_id int;
 k int; lane int; cost int; health int; winner bigint; msg text; was_open boolean;
 nick text:=left(regexp_replace(coalesce(args->>'name',''),'[^[:alnum:] _-]','','g'),12);
 air boolean:=coalesce(args->>'rules'='air',false);
 pilot jsonb:='{"turn":0,"luck":0,"dry":0,"guard":0,"loot":0}';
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
   select * into m from front.matches where (sortie is not null)=air and code=upper(args->>'code') and guest is null and result is null and created>now()-interval '2 min' for update;
   if not found or m.host=me.id then return '{"error":"missing"}'; end if;
  elsif op='quick' then
   select * into m from front.matches where (sortie is not null)=air and listed and guest is null and host<>me.id and result is null and created>now()-interval '2 min'
     order by created limit 1 for update;
  else m.code:=null;
  end if;
  if m.code is null then
   zone_id:=(args->>'zone')::int;
   insert into front.matches(code,zone,listed,host) values(upper(left(replace(gen_random_uuid()::text,'-',''),8)),zone_id,op='quick',me.id) returning * into m;
   if air then
    update front.matches set sortie=array[pilot,pilot],energy=array[50,50],hp=array[3600,3600] where code=m.code returning * into m;
   end if;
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
  elsif m.sortie is null then m:=front.advance(m);
  else
   k:=greatest(m.tick,least(90,floor(extract(epoch from (now()-m.started)))::int));
   m.energy:=array[least(50,m.energy[1]+2*(k-m.tick)),least(50,m.energy[2]+2*(k-m.tick))];
   m.tick:=k;
   if op='move' and k<90 and now()>=m.started then m:=front.air_move(m,side,args); end if;
   if m.tick>=90 or least(m.hp[1],m.hp[2])=0 then
    m.result:=case when m.hp[1]>m.hp[2] then 1 when m.hp[2]>m.hp[1] then 2 else 0 end;
   end if;
  end if;
  m.seen[side]:=now();
  if op='leave' and m.result is null then m.result:=3-side; end if;
  if m.result is not null then
   if m.result>0 then
    winner:=case when m.result=1 then m.host else m.guest end;
    update front.commanders set wins=wins+(id=winner)::int,losses=losses+(id<>winner)::int where id in (m.host,m.guest);
    update front.zones set faction=(select faction from front.commanders where id=winner),battles=battles+1 where id=m.zone;
   end if;
   update front.commanders set room=null where id in (m.host,m.guest) and room=m.code;
  elsif m.sortie is null and op='move' and now()>=m.started then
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
  update front.matches set sortie=m.sortie,result=m.result,hp=m.hp,tick=m.tick,energy=m.energy,troops=m.troops,serial=m.serial,seen=m.seen where code=m.code;
 end if;
 return jsonb_build_object('zone',m.zone,'side',side,'opponent',rival.nickname,'tick',m.tick,'hp',m.hp,'energy',m.energy[side],
  'pilot',m.sortie[side],'enemy',m.sortie[3-side],
  'age',floor(extract(epoch from (now()-m.started))*1000),'units',m.troops,'result',m.result,'msg',msg,'countdown',greatest(0,ceil(extract(epoch from (m.started-now())))));
end $$;
