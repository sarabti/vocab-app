import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LookupLinks } from "@/types";

const linkClassName = cn(
  buttonVariants({ variant: "outline" }),
  "h-11 w-full sm:flex-1",
);

const links = [
  { key: "cambridge", label: "Cambridge" },
  { key: "abadis", label: "Abadis" },
  { key: "google", label: "Google Translate" },
] as const;

export function DictionaryLinks({ hrefs }: { hrefs: LookupLinks }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      {links.map((link) => (
        <a
          key={link.key}
          href={hrefs[link.key]}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClassName}
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}
