"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { newWordSchema, type NewWordValues } from "@/lib/schemas/new-word";

export function useNewWordForm() {
  const form = useForm<NewWordValues>({
    resolver: zodResolver(newWordSchema),
    mode: "onSubmit",
    defaultValues: {
      word: "",
      kind: "word",
      persianDescription: "",
      englishDescription: "",
    },
  });

  function onSubmit(_values: NewWordValues) {
    // Saving comes later. A valid submit does nothing for now.
  }

  return { form, onSubmit };
}
