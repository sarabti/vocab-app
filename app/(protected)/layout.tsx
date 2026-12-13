import { Suspense } from "react";
import LogoutButton from "@/components/app/logout-button";
import { requireUser } from "@/lib/auth";

const headerClass = `
  sticky top-0 z-10 flex flex-row items-center justify-between gap-2 border-b
  bg-background/95 backdrop-blur
  px-4 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))]
  pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]
  sm:px-6
`;

// Request-time work lives here, inside a Suspense boundary.
async function UserHeader() {
  const user = await requireUser();

  return (
    <header className={headerClass}>
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight">Vocab App</h1>
        <p className="truncate text-xs text-muted-foreground" title={user.email}>
          {user.email}
        </p>
      </div>
      <LogoutButton />
    </header>
  );
}

// Same height as the real header, so nothing jumps when it streams in.
function HeaderSkeleton() {
  return (
    <header className={headerClass} aria-hidden>
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight">Vocab App</h1>
        <div className="mt-1 h-3 w-40 animate-pulse rounded bg-muted" />
      </div>
      <div className="h-8 w-24 shrink-0 rounded-4xl bg-muted" />
    </header>
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <Suspense fallback={<HeaderSkeleton />}>
        <UserHeader />
      </Suspense>

      <main
        className="
          mx-auto w-full max-w-3xl flex-1 px-4 py-6
          pb-[max(1.5rem,env(safe-area-inset-bottom))]
          sm:px-6 sm:py-10
        "
      >
        {children}
      </main>
    </div>
  );
}
