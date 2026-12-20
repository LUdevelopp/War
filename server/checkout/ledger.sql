-- Draft for a separate, explicit deployment. Requires server/front.sql.
begin;
create table front.gem_receipts (
  session_id text primary key,
  device_hash text not null check (device_hash ~ '^[0-9a-f]{64}$'),
  amount_eur_cents integer not null check (amount_eur_cents in (99,499,999)),
  paid_at timestamptz not null default now()
);
create index gem_receipts_device on front.gem_receipts(device_hash);
alter table front.gem_receipts enable row level security;
revoke all on front.gem_receipts from public, anon, authenticated;

-- Only the payment worker may call this function. The same Checkout session
-- is counted once even if multiple signed webhook deliveries race.
create function public.front_receipts(device text, receipt text default null, cents int default null)
returns bigint language plpgsql security definer set search_path='' as $$
begin
  if receipt is not null then
    insert into front.gem_receipts(session_id,device_hash,amount_eur_cents)
    values(receipt,device,cents) on conflict(session_id) do nothing;
  end if;
  return (select coalesce(sum(case amount_eur_cents
    when 99 then 100 when 499 then 550 when 999 then 1200 end),0)
    from front.gem_receipts where device_hash=device);
end $$;
revoke all on function public.front_receipts(text,text,integer) from public,anon,authenticated;
grant execute on function public.front_receipts(text,text,integer) to service_role;
commit;
