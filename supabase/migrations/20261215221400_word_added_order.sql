-- Permanent add order for each user. Batch number is
-- ((added_order - 1) / 10) + 1 and must stay in lockstep with
-- WORD_BATCH_SIZE in lib/schemas/word.ts. Deleting a word does not
-- move any other word into a different batch.

alter table public.words
  add column added_order integer;

with ranked as (
  select
    id,
    row_number() over (
      partition by user_id
      order by created_at, id
    ) as added_order
  from public.words
)
update public.words as words
set added_order = ranked.added_order
from ranked
where words.id = ranked.id;

alter table public.words
  alter column added_order set not null;

alter table public.words
  add constraint words_added_order_positive check (added_order >= 1);

create unique index words_user_id_added_order_idx
  on public.words (user_id, added_order);

create or replace function public.assign_word_added_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));

  select coalesce(max(added_order), 0) + 1
    into new.added_order
  from public.words
  where user_id = new.user_id;

  return new;
end;
$$;

create trigger words_assign_added_order
  before insert on public.words
  for each row
  execute function public.assign_word_added_order();

create or replace function public.keep_word_added_order()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.added_order := old.added_order;
  return new;
end;
$$;

create trigger words_keep_added_order
  before update on public.words
  for each row
  execute function public.keep_word_added_order();

comment on column public.words.added_order is
  'Permanent 1-based position for this user, assigned when the word is saved. Batch number is ((added_order - 1) / 10) + 1.';
