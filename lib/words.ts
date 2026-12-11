import "server-only";

import { requireUser } from "@/lib/auth";
import {
  WORDS_PAGE_SIZE,
  parseCreateWord,
  parseWordPage,
} from "@/lib/schemas/word";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";
import type { Pronunciation, Word, WordPage } from "@/types";

type WordRow = Database["public"]["Tables"]["words"]["Row"];

const wordColumns =
  "id, user_id, word, kind, pronunciation_text, pronunciation_audio, persian_description, english_description, created_at";

export async function createWord(input: unknown): Promise<Word> {
  const user = await requireUser();
  const parsed = parseCreateWord(input);
  if (!parsed.success) {
    throw new Error(firstIssue(parsed.error.issues));
  }

  const { pronunciation } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("words")
    .insert({
      user_id: user.id,
      word: parsed.data.word,
      kind: parsed.data.kind,
      pronunciation_text: pronunciation?.text ?? null,
      pronunciation_audio: pronunciation?.audio ?? null,
      persian_description: parsed.data.persianDescription,
      english_description: parsed.data.englishDescription,
    })
    .select(wordColumns)
    .single();

  if (error || !data) {
    console.error(error);
    throw new Error("Couldn't save the word.");
  }

  return toWord(data);
}

export async function listWords(page: unknown = 1): Promise<WordPage> {
  const parsedPage = parseWordPage(page);
  if (!parsedPage.success) {
    throw new Error(firstIssue(parsedPage.error.issues));
  }

  const user = await requireUser();
  const supabase = await createClient();
  const from = (parsedPage.data - 1) * WORDS_PAGE_SIZE;
  const to = from + WORDS_PAGE_SIZE;

  const { data, error } = await supabase
    .from("words")
    .select(wordColumns)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, to);

  if (error || !data) {
    console.error(error);
    throw new Error("Couldn't load words.");
  }

  const hasNextPage = data.length > WORDS_PAGE_SIZE;
  return {
    words: data.slice(0, WORDS_PAGE_SIZE).map(toWord),
    page: parsedPage.data,
    pageSize: WORDS_PAGE_SIZE,
    hasNextPage,
  };
}

function toWord(row: WordRow): Word {
  return {
    id: row.id,
    userId: row.user_id,
    word: row.word,
    kind: row.kind,
    pronunciation: toPronunciation(row),
    persianDescription: row.persian_description,
    englishDescription: row.english_description,
    createdAt: row.created_at,
  };
}

function toPronunciation(row: WordRow): Pronunciation | null {
  if (!row.pronunciation_text && !row.pronunciation_audio) return null;
  return {
    text: row.pronunciation_text,
    audio: row.pronunciation_audio,
  };
}

function firstIssue(issues: { message: string }[]): string {
  return issues[0]?.message ?? "Check the word and try again.";
}
