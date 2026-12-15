"use client";

import { Tabs } from "@base-ui/react/tabs";
import { AllWords } from "@/components/app/review/all-words";
import { WordBatches } from "@/components/app/review/word-batches";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const bookTabClass = cn(
  "relative min-h-11 flex-1 rounded-t-xl border border-b-0 px-3 text-sm font-medium whitespace-nowrap sm:flex-none sm:px-5",
  "bg-muted text-muted-foreground",
  "mb-1.5 cursor-pointer",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  "data-active:z-10 data-active:-mb-px data-active:border-foreground/10 data-active:bg-card data-active:text-foreground",
  "data-active:after:pointer-events-none data-active:after:absolute data-active:after:inset-x-0 data-active:after:-bottom-1 data-active:after:h-1 data-active:after:bg-card data-active:after:content-['']",
);

export function ReviewModes() {
  return (
    <Tabs.Root defaultValue="all" className="flex w-full flex-col">
      <Tabs.List className="relative z-10 flex items-end gap-2 px-3 sm:px-5">
        <Tabs.Tab value="all" className={bookTabClass}>
          All words
        </Tabs.Tab>
        <Tabs.Tab value="batches" className={bookTabClass}>
          Batches
        </Tabs.Tab>
      </Tabs.List>

      <Tabs.Panel value="all" className="relative z-0 outline-none">
        <Card size="sm">
          <CardContent>
            <AllWords />
          </CardContent>
        </Card>
      </Tabs.Panel>

      <Tabs.Panel value="batches" className="relative z-0 outline-none">
        <Card size="sm">
          <CardContent>
            <WordBatches />
          </CardContent>
        </Card>
      </Tabs.Panel>
    </Tabs.Root>
  );
}
