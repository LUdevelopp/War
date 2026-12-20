-- Only the payment worker can read orders or record a verified event.
create table front.pass_orders (
 id uuid primary key default gen_random_uuid(),
 device_hash text not null check(device_hash ~ '^[0-9a-f]{64}$'),
 season_id integer not null,
 live_mode boolean not null,
 price integer not null check(price in (499,500,999)),
 state text not null default 'pending' check(state in ('pending','paid','expired','refunded')),
 checkout text unique,
 opened timestamptz not null default now()
);
create index pass_customer on front.pass_orders(device_hash,season_id,live_mode);
create unique index pass_pending on front.pass_orders(device_hash,season_id,live_mode) where state='pending';
alter table front.pass_orders enable row level security;
revoke all on front.pass_orders from public,anon,authenticated;

create function public.shadow_pass_order(
 device text, season integer, reality boolean, op text default 'status',
 cents integer default null, ticket uuid default null, session_ref text default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 pending front.pass_orders;
 access_level int;
 silver boolean;
 upgrade boolean;
 gold boolean;
begin
 if device is null or device !~ '^[0-9a-f]{64}$' or season is null or reality is null then
  raise exception 'invalid request';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(device,0));
 if op in ('bind','paid','expired','refunded') then
  if session_ref is null or session_ref !~ '^cs_[A-Za-z0-9_]+$' then raise exception 'session required'; end if;
  update front.pass_orders set checkout=session_ref,state=case
    when state='refunded' or op='refunded' then 'refunded'
    when state='paid' or op='paid' then 'paid'
    when op='expired' then 'expired'
    else state end
   where id=ticket and device_hash=device and live_mode=reality and season_id=season and price=cents
   and (checkout is null or checkout=session_ref);
  if not found then raise exception 'order mismatch'; end if;
 elsif op not in ('status','reserve') then raise exception 'invalid operation'; end if;
 select bool_or(price=499),bool_or(price=500),bool_or(price=999) into silver,upgrade,gold
 from front.pass_orders where device_hash=device and live_mode=reality and season_id=season and state='paid';
 access_level:=case when gold or (silver and upgrade) then 2 when silver then 1 else 0 end;
 select * into pending from front.pass_orders where device_hash=device and live_mode=reality and season_id=season and state='pending';
 if op='reserve' then
  -- A failed request may have stopped before Stripe returned the session.
  -- All possible sessions for that reservation have expired after 40 minutes.
  if pending.id is not null and pending.checkout is null and pending.opened<now()-interval '40 minutes' then
   update front.pass_orders set state='expired' where id=pending.id;
   pending:=null;
  end if;
  if cents is null or not ((access_level=0 and cents in (499,999)) or (access_level=1 and cents=500))
   then raise exception 'not eligible'; end if;
  if pending.id is null then
   insert into front.pass_orders(device_hash,season_id,live_mode,price) values(device,season,reality,cents) returning * into pending;
  elsif pending.price<>cents then raise exception 'payment in progress';
  end if;
 end if;
 return jsonb_build_object('level',access_level,'orderId',pending.id,'cents',pending.price,'session',pending.checkout,
  'opened',floor(extract(epoch from pending.opened)));
end $$;
revoke all on function public.shadow_pass_order(text,integer,boolean,text,integer,uuid,text) from public,anon,authenticated;
grant execute on function public.shadow_pass_order(text,integer,boolean,text,integer,uuid,text) to service_role;
