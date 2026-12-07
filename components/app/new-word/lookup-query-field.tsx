"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EntryKind } from "@/types";

export function LookupQueryField({
  kind,
  value,
  onChange,
}: {
  kind: EntryKind;
  value: string;
  onChange: (value: string) => void;
}) {
  const isWord = kind === "word";

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="lookup-query">{isWord ? "Word" : "Idiom"}</Label>
      <Input
        id="lookup-query"
        name="query"
        value={value}
        maxLength={40}
        autoComplete="off"
        enterKeyHint="search"
        placeholder={isWord ? "hello" : "take a bus"}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
