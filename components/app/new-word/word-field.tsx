"use client";

import type { KeyboardEvent } from "react";
import { Controller, useWatch, type Control } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { WORD_MAX_LENGTH, type NewWordValues } from "@/lib/schemas/new-word";

export function WordField({
  control,
  onSearch,
}: {
  control: Control<NewWordValues>;
  onSearch: () => void;
}) {
  const kind = useWatch({ control, name: "kind" });
  const isWord = kind !== "idiom";

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    onSearch();
  }

  return (
    <Controller
      name="word"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="word">{isWord ? "Word" : "Idiom"}</FieldLabel>
          <Input
            {...field}
            id="word"
            maxLength={WORD_MAX_LENGTH}
            autoComplete="off"
            enterKeyHint="search"
            placeholder={isWord ? "hello" : "take a bus"}
            aria-invalid={fieldState.invalid}
            className="h-11"
            onKeyDown={onKeyDown}
          />
          {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
        </Field>
      )}
    />
  );
}
