"use client";

import { Label } from "@/components/ui/label";
import type { EntryKind } from "@/types";

export function EntryKindField({
  kind,
  onChange,
}: {
  kind: EntryKind;
  onChange: (kind: EntryKind) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="sr-only">Entry type</legend>
      <Label className="min-h-11 cursor-pointer text-base font-normal">
        <input
          type="radio"
          name="entry-type"
          value="word"
          checked={kind === "word"}
          onChange={() => onChange("word")}
          className="size-4 accent-primary"
        />
        Single word
      </Label>
      <Label className="min-h-11 cursor-pointer text-base font-normal">
        <input
          type="radio"
          name="entry-type"
          value="idiom"
          checked={kind === "idiom"}
          onChange={() => onChange("idiom")}
          className="size-4 accent-primary"
        />
        Idiom
      </Label>
    </fieldset>
  );
}
