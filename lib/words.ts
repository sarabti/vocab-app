import "server-only";

import { requireUser } from "@/lib/auth";
import {
  WORD_BATCH_SIZE,
  WORDS_PAGE_SIZE,
  parseBatchNumber,
  parseCreateWord,
  parseWordListQuery,
} from "@/lib/schemas/word";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";
import type {
  Pronunciation,
  Word,
  WordBatchSummary,
  WordPage,
} from "@/types";

type WordRow = Database["public"]["Tables"]["words"]["Row"];

const wordColumns =
  "id, user_id, word, kind, pronunciation_text, pronunciation_audio, persian_description, english_description, created_at, added_order";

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

export async function listWords(input: unknown = {}): Promise<WordPage> {
  const parsed = parseWordListQuery(input);
  if (!parsed.success) {
    throw new Error(firstIssue(parsed.error.issues));
  }

  const { page, sort } = parsed.data;
  const user = await requireUser();
  const supabase = await createClient();
  const from = (page - 1) * WORDS_PAGE_SIZE;
  const to = from + WORDS_PAGE_SIZE;

  const { data, error } = await supabase
    .from("words")
    .select(wordColumns)
    .eq("user_id", user.id)
    .order("added_order", { ascending: sort === "asc" })
    .range(from, to);

  if (error || !data) {
    console.error(error);
    throw new Error("Couldn't load words.");
  }

  const hasNextPage = data.length > WORDS_PAGE_SIZE;
  return {
    words: data.slice(0, WORDS_PAGE_SIZE).map(toWord),
    page,
    pageSize: WORDS_PAGE_SIZE,
    hasNextPage,
  };
}

export async function listBatchSummaries(): Promise<WordBatchSummary[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("words")
    .select("added_order")
    .eq("user_id", user.id)
    .order("added_order", { ascending: true });

  if (error || !data) {
    console.error(error);
    throw new Error("Couldn't load words.");
  }

  const counts = new Map<number, number>();
  for (const row of data) {
    const number = batchNumber(row.added_order);
    counts.set(number, (counts.get(number) ?? 0) + 1);
  }

  return Array.from(counts, ([number, count]) => ({ number, count }));
}

export async function listBatchWords(batchNumber: unknown): Promise<Word[]> {
  const parsed = parseBatchNumber(batchNumber);
  if (!parsed.success) {
    throw new Error(firstIssue(parsed.error.issues));
  }

  const user = await requireUser();
  const supabase = await createClient();
  const start = (parsed.data - 1) * WORD_BATCH_SIZE + 1;
  const end = parsed.data * WORD_BATCH_SIZE;

  const { data, error } = await supabase
    .from("words")
    .select(wordColumns)
    .eq("user_id", user.id)
    .gte("added_order", start)
    .lte("added_order", end)
    .order("added_order", { ascending: true });

  if (error || !data) {
    console.error(error);
    throw new Error("Couldn't load words.");
  }

  return data.map(toWord);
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
    addedOrder: row.added_order,
  };
}

function batchNumber(addedOrder: number): number {
  return Math.floor((addedOrder - 1) / WORD_BATCH_SIZE) + 1;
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
