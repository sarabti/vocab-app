"use client";

import { WordRow } from "@/components/app/review/word-row";
import { Button } from "@/components/ui/button";
import { useWordBatches } from "@/hooks/use-word-batches";
import { cn } from "@/lib/utils";

export function WordBatches() {
  const batches = useWordBatches();

  if (batches.status === "loading") {
    return (
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Loading words…
      </p>
    );
  }

  if (batches.status === "error") {
    return (
      <div className="flex flex-col items-start gap-3" aria-live="polite">
        <p className="text-sm text-muted-foreground">Couldn&apos;t load words.</p>
        <Button type="button" variant="outline" className="h-11" onClick={batches.reload}>
          Try again
        </Button>
      </div>
    );
  }

  if (batches.summaries.length === 0) {
    return <p className="text-sm text-muted-foreground">No words yet.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Batches">
        {batches.summaries.map((batch) => {
          const selected = batches.selected === batch.number;
          return (
            <button
              key={batch.number}
              type="button"
              aria-pressed={selected}
              aria-label={`Batch ${batch.number}`}
              className={cn(
                "flex size-12 items-center justify-center rounded-lg text-sm font-medium ring-1 ring-foreground/10",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "bg-primary text-primary-foreground ring-primary"
                  : "bg-muted text-foreground",
              )}
              onClick={() => batches.selectBatch(batch.number)}
            >
              {batch.number}
            </button>
          );
        })}
      </div>

      {batches.selected != null ? (
        <section aria-label={`Batch ${batches.selected}`}>
          <h2 className="text-sm font-medium text-muted-foreground">
            Batch {batches.selected}
          </h2>

          {batches.wordsStatus === "loading" ? (
            <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
              Loading words…
            </p>
          ) : null}

          {batches.wordsStatus === "error" ? (
            <div className="mt-3 flex flex-col items-start gap-3" aria-live="polite">
              <p className="text-sm text-muted-foreground">Couldn&apos;t load words.</p>
              <Button
                type="button"
                variant="outline"
                className="h-11"
                onClick={batches.retryWords}
              >
                Try again
              </Button>
            </div>
          ) : null}

          {batches.wordsStatus === "ready" && batches.words.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No words in this batch.</p>
          ) : null}

          {batches.words.length > 0 ? (
            <ul className="mt-2 divide-y divide-border">
              {batches.words.map((word) => (
                <WordRow key={word.id} word={word} />
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
