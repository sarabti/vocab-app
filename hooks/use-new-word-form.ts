"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { createWordAction } from "@/lib/actions/word.actions";
import { newWordSchema, type NewWordValues } from "@/lib/schemas/new-word";
import type { Pronunciation, SearchResult } from "@/types";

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

  async function onSubmit(values: NewWordValues, result: SearchResult | null) {
    try {
      await createWordAction({
        ...values,
        pronunciation: pronunciationToSave(values.kind, result),
      });
      toast.success("Word saved");
      form.reset();
      return true;
    } catch (error) {
      unstable_rethrow(error);
      toast.error(errorMessage(error));
      return false;
    }
  }

  return { form, onSubmit };
}

function pronunciationToSave(
  kind: NewWordValues["kind"],
  result: SearchResult | null,
): Pronunciation | null {
  if (kind !== "word" || result?.kind !== "word") return null;
  if (result.pronunciation?.status !== "ready") return null;
  return result.pronunciation.value;
}

function errorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (!message || message.includes("specific message is omitted")) {
    return "Couldn't save the word.";
  }
  return message;
}
