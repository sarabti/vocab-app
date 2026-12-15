"use client";

import { useEffect, useRef } from "react";
import { WordRow } from "@/components/app/review/word-row";
import { Button } from "@/components/ui/button";
import { useWordList } from "@/hooks/use-word-list";
import type { WordSort } from "@/types";

const sorts: { value: WordSort; label: string }[] = [
  { value: "desc", label: "Newest" },
  { value: "asc", label: "Oldest" },
];

export function AllWords() {
  const {
    sort,
    setSort,
    words,
    status,
    loadingMore,
    moreError,
    hasNextPage,
    loadMore,
    retry,
    retryMore,
  } = useWordList();
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage || moreError || status !== "ready") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, loadMore, moreError, status]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2" role="group" aria-label="Sort">
        {sorts.map((option) => (
          <Button
            key={option.value}
            type="button"
            variant={sort === option.value ? "default" : "outline"}
            aria-pressed={sort === option.value}
            className="h-11 flex-1 sm:flex-none"
            onClick={() => setSort(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {status === "loading" ? (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Loading words…
        </p>
      ) : null}

      {status === "error" ? (
        <div className="flex flex-col items-start gap-3" aria-live="polite">
          <p className="text-sm text-muted-foreground">Couldn&apos;t load words.</p>
          <Button type="button" variant="outline" className="h-11" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : null}

      {status === "ready" && words.length === 0 ? (
        <p className="text-sm text-muted-foreground">No words yet.</p>
      ) : null}

      {words.length > 0 ? (
        <ul className="divide-y divide-border">
          {words.map((word) => (
            <WordRow key={word.id} word={word} />
          ))}
        </ul>
      ) : null}

      {loadingMore ? (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Loading more…
        </p>
      ) : null}

      {moreError ? (
        <div className="flex flex-col items-start gap-3" aria-live="polite">
          <p className="text-sm text-muted-foreground">Couldn&apos;t load more words.</p>
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={retryMore}
          >
            Try again
          </Button>
        </div>
      ) : null}

      <div ref={sentinelRef} className="h-px" aria-hidden />
    </div>
  );
}
