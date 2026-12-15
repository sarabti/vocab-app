import type { EntryKind, Word } from "@/types";

export function WordRow({ word }: { word: Word }) {
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 text-base font-medium wrap-break-word">{word.word}</p>
        <span className="shrink-0 text-xs text-muted-foreground">
          {kindLabel(word.kind)}
        </span>
      </div>
      {word.pronunciation?.text ? (
        <p className="mt-1 text-sm tracking-wide text-muted-foreground">
          {word.pronunciation.text}
        </p>
      ) : null}
      {word.persianDescription ? (
        <p dir="rtl" lang="fa" className="mt-2 text-sm leading-6">
          {word.persianDescription}
        </p>
      ) : null}
      {word.englishDescription ? (
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {word.englishDescription}
        </p>
      ) : null}
    </li>
  );
}

function kindLabel(kind: EntryKind): string {
  return kind === "idiom" ? "Idiom" : "Word";
}
