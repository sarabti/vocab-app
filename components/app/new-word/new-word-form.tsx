"use client";

import { useWatch } from "react-hook-form";
import { DescriptionField } from "@/components/app/new-word/description-field";
import { EntryKindField } from "@/components/app/new-word/entry-kind-field";
import { LookupResults } from "@/components/app/new-word/lookup-results";
import { WordField } from "@/components/app/new-word/word-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useNewWordForm } from "@/hooks/use-new-word-form";
import { useWordLookup } from "@/hooks/use-word-lookup";

export function NewWordForm() {
  const { form, onSubmit } = useNewWordForm();
  const lookup = useWordLookup();
  const word = useWatch({ control: form.control, name: "word" });

  function search() {
    const values = form.getValues();
    void lookup.search(values.word, values.kind);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New words</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          onSubmit={form.handleSubmit(async (values) => {
            const saved = await onSubmit(values, lookup.result);
            if (saved) lookup.clear();
          })}
        >
          <FieldGroup className="gap-4">
            <WordField control={form.control} onSearch={search} />
            <EntryKindField
              control={form.control}
              onKindChange={lookup.changeKind}
            />
            <Button
              type="button"
              onClick={search}
              disabled={!word.trim() || lookup.searching}
              className="h-11 w-full sm:w-auto"
            >
              Search
            </Button>
            {lookup.result ? (
              <LookupResults
                result={lookup.result}
                playing={lookup.playing}
                onPlay={lookup.playPronunciation}
              />
            ) : null}
            <DescriptionField
              control={form.control}
              name="persianDescription"
              label="Persian description"
              dir="rtl"
            />
            <DescriptionField
              control={form.control}
              name="englishDescription"
              label="English description"
            />
            <Button
              type="submit"
              disabled={!word.trim() || form.formState.isSubmitting}
              className="h-11 w-full sm:w-auto"
            >
              {form.formState.isSubmitting ? "Adding..." : "Add"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
