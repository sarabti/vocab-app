"use client";

import { Button } from "@/components/ui/button";
import type { PronunciationState } from "@/types";

export function PronunciationLine({
  state,
  playing,
  onToggle,
}: {
  state: PronunciationState;
  playing: boolean;
  onToggle: (src: string) => void;
}) {
  if (state.status === "loading") {
    return (
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Looking up pronunciation…
      </p>
    );
  }

  if (state.status === "missing") {
    return (
      <p className="text-sm text-muted-foreground" aria-live="polite">
        No pronunciation found
      </p>
    );
  }

  const { text, audio } = state.value;

  return (
    <div className="flex flex-wrap items-center gap-3" aria-live="polite">
      {text ? <p className="text-lg tracking-wide">{text}</p> : null}
      {audio ? (
        <Button
          type="button"
          variant="secondary"
          aria-pressed={playing}
          className="h-11"
          onClick={() => onToggle(audio)}
        >
          {playing ? "Pause" : "Play"}
        </Button>
      ) : null}
    </div>
  );
}
