import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LookupLinks } from "@/types";

const linkClassName = cn(
  buttonVariants({ variant: "outline" }),
  "h-auto min-h-10 min-w-0 flex-1 whitespace-normal px-2 text-center leading-tight",
);

const links = [
  { key: "cambridge", label: "Cambridge" },
  { key: "abadis", label: "Abadis" },
  { key: "google", label: "Google Translate" },
] as const;

export function DictionaryLinks({ hrefs }: { hrefs: LookupLinks }) {
  return (
    <div className="flex flex-row gap-2">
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
