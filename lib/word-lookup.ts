import { LookupLinks, Phonetic, Pronunciation } from "@/types";

export function toDictionarySlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildLookupLinks(query: string): LookupLinks | null {
  const trimmed = query.trim();
  const slug = toDictionarySlug(trimmed);
  if (!slug) return null;

  const text = encodeURIComponent(`${trimmed}\n`);

  return {
    cambridge: `https://dictionary.cambridge.org/dictionary/english/${slug}`,
    abadis: `https://abadis.ir/entofa/${slug}/`,
    google: `https://translate.google.com/?sl=en&tl=fa&text=${text}&op=translate`,
  };
}

export function pickPronunciation(phonetics: Phonetic[]): Pronunciation {
  const withBoth = phonetics.find(
    (item) => hasText(item.text) && hasText(item.audio),
  );
  if (withBoth?.text && withBoth.audio) {
    return { text: withBoth.text.trim(), audio: withBoth.audio.trim() };
  }

  const text =
    phonetics.find((item) => hasText(item.text))?.text?.trim() ?? null;
  const audio =
    phonetics.find((item) => hasText(item.audio))?.audio?.trim() ?? null;

  return { text, audio };
}

export async function fetchPronunciation(
  word: string,
): Promise<Pronunciation | null> {
  const query = word.trim();
  const response = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(query)}`,
  );

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error("Couldn't load pronunciation.");
  }

  const pronunciation = pickPronunciation(readPhonetics(await response.json()));
  if (!pronunciation.text && !pronunciation.audio) return null;
  return pronunciation;
}

function hasText(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function readPhonetics(payload: unknown): Phonetic[] {
  if (!Array.isArray(payload)) return [];

  const phonetics: Phonetic[] = [];
  for (const entry of payload) {
    if (!isRecord(entry) || !Array.isArray(entry.phonetics)) continue;
    for (const item of entry.phonetics) {
      if (!isRecord(item)) continue;
      phonetics.push({
        text: typeof item.text === "string" ? item.text : undefined,
        audio: typeof item.audio === "string" ? item.audio : undefined,
      });
    }
  }
  return phonetics;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
