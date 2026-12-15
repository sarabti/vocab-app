import { z } from "zod";
import {
  DESCRIPTION_MAX_LENGTH,
  newWordSchema,
} from "@/lib/schemas/new-word";

export const WORDS_PAGE_SIZE = 10;

/** Fixed batch size. Must stay 10 so a word's batch never shifts. */
export const WORD_BATCH_SIZE = 10;
export const PRONUNCIATION_TEXT_MAX_LENGTH = 200;
export const PRONUNCIATION_AUDIO_MAX_LENGTH = 2000;

const pronunciationText = z.union([
  z.null(),
  z
    .string()
    .trim()
    .min(1)
    .max(PRONUNCIATION_TEXT_MAX_LENGTH, "Use 200 characters or fewer."),
]);

const pronunciationAudio = z.union([
  z.null(),
  z
    .string()
    .trim()
    .max(PRONUNCIATION_AUDIO_MAX_LENGTH, "Use a shorter audio URL.")
    .pipe(
      z.url({
        protocol: /^https$/,
        error: "Use an https audio URL.",
      }),
    ),
]);

const pronunciationSchema = z
  .object({
    text: pronunciationText,
    audio: pronunciationAudio,
  })
  .nullable()
  .refine(
    (value) => value === null || Boolean(value.text) || Boolean(value.audio),
    { error: "Pronunciation needs text or audio." },
  );

export const createWordSchema = newWordSchema
  .extend({
    persianDescription: z
      .string()
      .trim()
      .max(DESCRIPTION_MAX_LENGTH, "Use 300 characters or fewer."),
    englishDescription: z
      .string()
      .trim()
      .max(DESCRIPTION_MAX_LENGTH, "Use 300 characters or fewer."),
    pronunciation: pronunciationSchema,
  })
  .refine((value) => value.kind !== "idiom" || value.pronunciation === null, {
    path: ["pronunciation"],
    error: "Idioms don't have a pronunciation.",
  });

export const wordPageSchema = z
  .number({ error: "Page must be a whole number starting at 1." })
  .int({ error: "Page must be a whole number starting at 1." })
  .min(1, "Page must be a whole number starting at 1.");

export const wordSortSchema = z.enum(["asc", "desc"], {
  error: "Sort must be ascending or descending.",
});

export const wordListQuerySchema = z.object({
  page: wordPageSchema.default(1),
  sort: wordSortSchema.default("desc"),
});

export const batchNumberSchema = z
  .number({ error: "Batch must be a whole number starting at 1." })
  .int({ error: "Batch must be a whole number starting at 1." })
  .min(1, "Batch must be a whole number starting at 1.");

export type CreateWordInput = z.infer<typeof createWordSchema>;

export function parseCreateWord(input: unknown) {
  return createWordSchema.safeParse(collapsePronunciation(input));
}

export function parseWordListQuery(input: unknown) {
  const value =
    input == null ? {} : typeof input === "number" ? { page: input } : input;
  return wordListQuerySchema.safeParse(value);
}

export function parseBatchNumber(batchNumber: unknown) {
  return batchNumberSchema.safeParse(batchNumber);
}

function collapsePronunciation(input: unknown): unknown {
  if (!input || typeof input !== "object") return input;

  const record = input as { pronunciation?: unknown };
  return {
    ...record,
    pronunciation: emptyPronunciationToNull(record.pronunciation),
  };
}

function emptyPronunciationToNull(value: unknown): unknown {
  if (value == null) return null;
  if (typeof value !== "object") return value;

  const record = value as { text?: unknown; audio?: unknown };
  const text = blankStringToNull(record.text);
  const audio = blankStringToNull(record.audio);
  if (text === null && audio === null) return null;
  return { text, audio };
}

function blankStringToNull(value: unknown): unknown {
  if (value == null) return null;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}
