"use client";

import { Controller, type Control } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  DESCRIPTION_MAX_LENGTH,
  type NewWordValues,
} from "@/lib/schemas/new-word";

type DescriptionName = "persianDescription" | "englishDescription";

export function DescriptionField({
  control,
  name,
  label,
  dir,
}: {
  control: Control<NewWordValues>;
  name: DescriptionName;
  label: string;
  dir?: "rtl" | "ltr";
}) {
  const isPersian = dir === "rtl";

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Textarea
            {...field}
            id={name}
            dir={dir}
            lang={isPersian ? "fa" : "en"}
            maxLength={DESCRIPTION_MAX_LENGTH}
            rows={4}
            autoComplete="off"
            aria-invalid={fieldState.invalid}
            className="min-h-24"
          />
          <FieldDescription className={isPersian ? "text-end" : undefined}>
            {field.value.length}/{DESCRIPTION_MAX_LENGTH}
          </FieldDescription>
          {fieldState.invalid ? (
            <FieldError errors={[fieldState.error]} />
          ) : null}
        </Field>
      )}
    />
  );
}
