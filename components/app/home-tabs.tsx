"use client";

import { NewWordForm } from "@/components/app/new-word/new-word-form";
import { ReviewModes } from "@/components/app/review/review-modes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function HomeTabs() {
  return (
    <Tabs defaultValue="new" className="w-full gap-4">
      <TabsList className="w-full p-1.5 group-data-horizontal/tabs:h-12">
        <TabsTrigger value="new" className="rounded-4xl">
          New words
        </TabsTrigger>
        <TabsTrigger value="review" className="rounded-4xl">
          Review
        </TabsTrigger>
      </TabsList>

      <TabsContent value="new">
        <NewWordForm />
      </TabsContent>

      <TabsContent value="review">
        <ReviewModes />
      </TabsContent>
    </Tabs>
  );
}
