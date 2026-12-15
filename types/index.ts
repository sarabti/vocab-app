export type LookupLinks = {
  cambridge: string;
  abadis: string;
  google: string;
};

export type Pronunciation = {
  text: string | null;
  audio: string | null;
};

export type Phonetic = {
  text?: string;
  audio?: string;
  sourceUrl?: string;
};

export type EntryKind = "word" | "idiom";

export type WordSort = "asc" | "desc";

export type Word = {
  id: string;
  userId: string;
  word: string;
  kind: EntryKind;
  pronunciation: Pronunciation | null;
  persianDescription: string;
  englishDescription: string;
  createdAt: string;
  addedOrder: number;
};

export type WordPage = {
  words: Word[];
  page: number;
  pageSize: number;
  hasNextPage: boolean;
};

export type WordBatchSummary = {
  number: number;
  count: number;
};

export type PronunciationState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "ready"; value: Pronunciation };

export type SearchResult = {
  kind: EntryKind;
  links: LookupLinks;
  pronunciation: PronunciationState | null;
};
