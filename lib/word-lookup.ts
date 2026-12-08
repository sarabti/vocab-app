import { resolveCommonsAudio } from "@/lib/actions/pronunciation.actions";
import { LookupLinks, Phonetic, Pronunciation } from "@/types";

type PickedPronunciation = Pronunciation & { sourceUrl: string | null };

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

export function pickPronunciation(phonetics: Phonetic[]): PickedPronunciation {
  const withBoth = phonetics.find(
    (item) =>
      hasText(item.text) && (hasText(item.sourceUrl) || hasText(item.audio)),
  );
  const chosen =
    withBoth ??
    phonetics.find((item) => hasText(item.sourceUrl) || hasText(item.audio));
  const text =
    (chosen && hasText(chosen.text) ? chosen.text : undefined) ??
    phonetics.find((item) => hasText(item.text))?.text;

  return {
    text: text?.trim() ?? null,
    audio: chosen && hasText(chosen.audio) ? chosen.audio.trim() : null,
    sourceUrl:
      chosen && hasText(chosen.sourceUrl) ? chosen.sourceUrl.trim() : null,
  };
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

  const picked = pickPronunciation(readPhonetics(await response.json()));
  const audio = await playableAudio(picked);
  if (!picked.text && !audio) return null;
  return { text: picked.text, audio };
}

async function playableAudio(
  picked: PickedPronunciation,
): Promise<string | null> {
  if (picked.sourceUrl) {
    const resolved = await resolveCommonsAudio(picked.sourceUrl);
    if (resolved) return resolved;
  }
  if (picked.audio && !isBrokenDictionaryAudio(picked.audio)) return picked.audio;
  return null;
}

function isBrokenDictionaryAudio(url: string): boolean {
  return url.includes("://api.dictionaryapi.dev/media/");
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
        sourceUrl:
          typeof item.sourceUrl === "string" ? item.sourceUrl : undefined,
      });
    }
  }
  return phonetics;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
