"use server";

import { createWord, listWords } from "@/lib/words";

export async function createWordAction(input: unknown) {
  return createWord(input);
}

export async function listWordsAction(page?: number) {
  return listWords(page);
}
