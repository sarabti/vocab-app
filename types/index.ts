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

export type PronunciationState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "ready"; value: Pronunciation };

export type SearchResult = {
  kind: EntryKind;
  links: LookupLinks;
  pronunciation: PronunciationState | null;
};
