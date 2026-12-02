-- Guardian flow for under-18 sign-ups.
--
-- A guardian now gets two options:
--   approve : BloomAbroad may contact their child (the old "confirm" behaviour)
--   handle  : the guardian signs up as a parent or sponsor and takes their child through the
--             enrolment readiness assessment themselves. The child is not contacted.
--
-- Additive and safe to run on the live database. Run it AFTER the two earlier migrations and
-- BEFORE redeploying the notify-waitlist function and the site.

alter table public.waitlist
  add column if not exists guardian_choice       text
    check (guardian_choice in ('approve', 'handle')),
  add column if not exists guardian_responded_at timestamptz,
  add column if not exists linked_student_id     uuid references public.waitlist (id) on delete set null;

comment on column public.waitlist.guardian_choice is
  'Under-18 sign-ups: what the guardian chose. approve = we may contact the student. handle = the guardian signed up and handles the assessment.';
comment on column public.waitlist.linked_student_id is
  'On a guardian''s own row: the under-18 student they signed up for.';

-- ---------------------------------------------------------------------
-- 1. Public inserts can never set the guardian columns.
--    (The earlier trigger already resets the token and parent_confirmed_at.)
--    Only the security definer functions below, which run as the table owner, may set them.
-- ---------------------------------------------------------------------
create or replace function public.waitlist_reset_confirmation()
returns trigger
language plpgsql
as $$
begin
  new.parent_confirmation_token := gen_random_uuid();
  new.parent_confirmed_at := null;
  if current_user in ('anon', 'authenticated') then
    new.guardian_choice := null;
    new.guardian_responded_at := null;
    new.linked_student_id := null;
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. What the guardian page may ask. Only the student's first name is revealed,
--    to someone holding the secret link from the email.
-- ---------------------------------------------------------------------
create or replace function public.guardian_lookup(p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  select name, guardian_choice into r
    from public.waitlist
   where parent_confirmation_token = p_token
     and age_band = 'Under 18';

  if not found then
    return jsonb_build_object('status', 'invalid');
  end if;

  return jsonb_build_object(
    'status', case
      when r.guardian_choice = 'approve' then 'approved'
      when r.guardian_choice = 'handle'  then 'handled'
      else 'pending'
    end,
    'first_name', split_part(btrim(r.name), ' ', 1)
  );
end;
$$;

-- ---------------------------------------------------------------------
-- 3. Option A: approve. Same effect as before: sets parent_confirmed_at,
--    which makes the webhook email the student.
--    confirm_parent() stays, so links in emails already sent keep working.
-- ---------------------------------------------------------------------
create or replace function public.confirm_parent(p_token uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  select id, parent_confirmed_at, guardian_choice
    into r
    from public.waitlist
   where parent_confirmation_token = p_token;

  if not found then
    return 'invalid';
  end if;

  if r.parent_confirmed_at is not null or r.guardian_choice is not null then
    return 'already';
  end if;

  update public.waitlist
     set parent_confirmed_at = now(),
         guardian_choice = 'approve',
         guardian_responded_at = now()
   where id = r.id;

  return 'confirmed';
end;
$$;

-- ---------------------------------------------------------------------
-- 4. Option B: the guardian signs up and handles the assessment.
--    Creates the guardian's own Parent row (linked to the student) and records
--    the choice on the student's row. The student's parent_confirmed_at stays empty,
--    so the student is never emailed. The new row fires the normal sign-up webhook.
-- ---------------------------------------------------------------------
create or replace function public.guardian_handle(
  p_token        uuid,
  p_name         text,
  p_whatsapp     text,
  p_country      text,
  p_consent_text text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  s record;
begin
  select id, parent_email, parent_confirmed_at, guardian_choice, study_level, intended_start
    into s
    from public.waitlist
   where parent_confirmation_token = p_token
     and age_band = 'Under 18'
     for update;

  if not found then
    return 'invalid';
  end if;

  if s.parent_confirmed_at is not null or s.guardian_choice is not null then
    return 'already';
  end if;

  -- The guardian's email is the address the link was sent to, which we already hold.
  if coalesce(btrim(p_name), '') = ''
     or coalesce(s.parent_email, '') = ''
     or coalesce(btrim(p_consent_text), '') = '' then
    return 'invalid_details';
  end if;

  insert into public.waitlist
    (name, email, role, whatsapp, country, supporting, study_level, intended_start,
     consent_text, consent_at, linked_student_id, guardian_choice, guardian_responded_at)
  values
    (btrim(p_name), btrim(s.parent_email), 'Parent', nullif(btrim(coalesce(p_whatsapp, '')), ''),
     nullif(btrim(coalesce(p_country, '')), ''), 'My child', s.study_level, s.intended_start,
     p_consent_text, now(), s.id, 'handle', now());

  update public.waitlist
     set guardian_choice = 'handle',
         guardian_responded_at = now()
   where id = s.id;

  return 'handled';
end;
$$;

revoke all on function public.guardian_lookup(uuid) from public;
revoke all on function public.guardian_handle(uuid, text, text, text, text) from public;
grant execute on function public.guardian_lookup(uuid) to anon, authenticated;
grant execute on function public.guardian_handle(uuid, text, text, text, text) to anon, authenticated;
-- confirm_parent keeps its existing grants.
