-- Orders for the Stripe checkout.
--
-- Only the Edge Functions (service role) read or write this table. There is deliberately
-- no policy for anon or authenticated users, so the public API can neither list nor
-- change orders. Safe to run before payments open: nothing uses it until checkout is on.

create table if not exists public.orders (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  paid_at            timestamptz,

  tier               text not null check (tier in ('assessment', 'plus')),
  currency           text not null check (currency in ('eur', 'ngn', 'kes', 'ghs')),
  amount_minor       integer not null check (amount_minor > 0),   -- cents, kobo, etc.
  founding           boolean not null default false,

  status             text not null default 'pending'
                       check (status in ('pending', 'paid', 'expired', 'refunded')),

  buyer_name         text not null,
  buyer_email        text not null,
  paying_for         text not null check (paying_for in ('myself', 'someone_else')),
  student_name       text,
  student_email      text,

  -- The exact wording ticked, and when: the record that the person asked us to start now.
  consent_text       text not null,
  consent_at         timestamptz not null,

  stripe_session_id  text unique,
  stripe_payment_id  text
);

alter table public.orders enable row level security;
-- (no policies: the service role bypasses RLS, everyone else is locked out)

create index if not exists orders_status_idx on public.orders (status, founding, created_at);

-- How many founding places are spoken for: paid orders, plus unpaid ones started in the
-- last 35 minutes (a Stripe session lasts 31 minutes), so two people can't both take the
-- last place. Only the service role may call it.
create or replace function public.founding_places_taken()
returns integer
language sql
security definer
set search_path = public
as $$
  select count(*)::integer
    from public.orders
   where founding
     and (status = 'paid'
          or (status = 'pending' and created_at > now() - interval '35 minutes'));
$$;

revoke all on function public.founding_places_taken() from public, anon, authenticated;
grant execute on function public.founding_places_taken() to service_role;
