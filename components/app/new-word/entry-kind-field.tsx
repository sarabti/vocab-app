"use client";

import { Controller, type Control } from "react-hook-form";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import type { NewWordValues } from "@/lib/schemas/new-word";
import type { EntryKind } from "@/types";

const options: { value: EntryKind; label: string }[] = [
  { value: "word", label: "Single word" },
  { value: "idiom", label: "Idiom" },
];

export function EntryKindField({
  control,
  onKindChange,
}: {
  control: Control<NewWordValues>;
  onKindChange: () => void;
}) {
  return (
    <Controller
      name="kind"
      control={control}
      render={({ field, fieldState }) => (
        <FieldSet className="gap-1">
          <FieldLegend variant="label" className="mb-1">
            Type
          </FieldLegend>
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid}
            className="flex-wrap gap-x-4 gap-y-1"
          >
            {options.map((option) => (
              <FieldLabel
                key={option.value}
                className="min-h-11 cursor-pointer text-base font-normal"
              >
                <input
                  type="radio"
                  name={field.name}
                  value={option.value}
                  checked={field.value === option.value}
                  ref={option.value === "word" ? field.ref : undefined}
                  onBlur={field.onBlur}
                  onChange={() => {
                    field.onChange(option.value);
                    onKindChange();
                  }}
                  className="size-4 accent-primary"
                />
                {option.label}
              </FieldLabel>
            ))}
          </Field>
          {fieldState.invalid ? (
            <FieldError errors={[fieldState.error]} />
          ) : null}
        </FieldSet>
      )}
    />
  );
}
