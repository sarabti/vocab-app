"use client";

import { DictionaryLinks } from "@/components/app/new-word/dictionary-links";
import { PronunciationLine } from "@/components/app/new-word/pronunciation-line";
import type { SearchResult } from "@/types";

export function LookupResults({
  result,
  playing,
  onToggle,
}: {
  result: SearchResult;
  playing: boolean;
  onToggle: (src: string) => void;
}) {
  return (
    <div className="mt-6 flex flex-col gap-4">
      <DictionaryLinks hrefs={result.links} />
      {result.kind === "word" && result.pronunciation ? (
        <PronunciationLine
          state={result.pronunciation}
          playing={playing}
          onToggle={onToggle}
        />
      ) : null}
    </div>
  );
}
