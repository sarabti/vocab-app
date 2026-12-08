import { z } from "zod";

export const WORD_MAX_LENGTH = 40;
export const DESCRIPTION_MAX_LENGTH = 300;

export const entryKinds = ["word", "idiom"] as const;

export const newWordSchema = z.object({
  word: z
    .string()
    .trim()
    .min(1, "Enter a word.")
    .max(WORD_MAX_LENGTH, "Use 40 characters or fewer."),
  kind: z.enum(entryKinds, { error: "Choose a type." }),
  persianDescription: z
    .string()
    .max(DESCRIPTION_MAX_LENGTH, "Use 300 characters or fewer."),
  englishDescription: z
    .string()
    .max(DESCRIPTION_MAX_LENGTH, "Use 300 characters or fewer."),
});

export type NewWordValues = z.infer<typeof newWordSchema>;
