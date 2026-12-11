-- Saved vocabulary. Each row belongs to one auth user.
-- The app reads these newest-first, 10 rows at a time.
-- Lengths match lib/schemas/new-word.ts and lib/schemas/word.ts:
-- word 40, descriptions 300, pronunciation text 200, audio URL 2000.

create type public.entry_kind as enum ('word', 'idiom');

create table public.words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  word text not null,
  kind public.entry_kind not null,
  pronunciation_text text,
  pronunciation_audio text,
  persian_description text not null default '',
  english_description text not null default '',
  created_at timestamptz not null default now(),
  constraint words_word_trimmed check (word = btrim(word)),
  constraint words_word_length check (char_length(word) between 1 and 40),
  constraint words_persian_description_trimmed check (
    persian_description = btrim(persian_description)
  ),
  constraint words_persian_description_length check (
    char_length(persian_description) <= 300
  ),
  constraint words_english_description_trimmed check (
    english_description = btrim(english_description)
  ),
  constraint words_english_description_length check (
    char_length(english_description) <= 300
  ),
  constraint words_pronunciation_text_trimmed check (
    pronunciation_text is null or pronunciation_text = btrim(pronunciation_text)
  ),
  constraint words_pronunciation_text_length check (
    pronunciation_text is null
    or char_length(pronunciation_text) between 1 and 200
  ),
  constraint words_pronunciation_audio_https check (
    pronunciation_audio is null
    or (
      pronunciation_audio = btrim(pronunciation_audio)
      and char_length(pronunciation_audio) between 9 and 2000
      and pronunciation_audio like 'https://%'
    )
  ),
  constraint words_idiom_has_no_pronunciation check (
    kind <> 'idiom'
    or (pronunciation_text is null and pronunciation_audio is null)
  )
);

create index words_user_id_created_at_id_idx
  on public.words (user_id, created_at desc, id desc);

alter table public.words enable row level security;

create policy words_select_own
  on public.words
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy words_insert_own
  on public.words
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy words_update_own
  on public.words
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy words_delete_own
  on public.words
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on table public.words from public, anon;
grant select, insert, update, delete on table public.words to authenticated;

comment on table public.words is
  'A word or idiom saved by one user.';
comment on column public.words.kind is
  'word or idiom. Idioms never store pronunciation.';
comment on column public.words.pronunciation_text is
  'Phonetic spelling. Null when unknown, and always null for idioms.';
comment on column public.words.pronunciation_audio is
  'https URL for the pronunciation recording. Null when there is none.';
