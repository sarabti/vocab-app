"use server";

import {
  createWord,
  listBatchSummaries,
  listBatchWords,
  listWords,
} from "@/lib/words";
import type { WordSort } from "@/types";

export async function createWordAction(input: unknown) {
  return createWord(input);
}

export async function listWordsAction(input?: {
  page?: number;
  sort?: WordSort;
}) {
  return listWords(input ?? {});
}

export async function listBatchSummariesAction() {
  return listBatchSummaries();
}

export async function listBatchWordsAction(batchNumber: number) {
  return listBatchWords(batchNumber);
}
