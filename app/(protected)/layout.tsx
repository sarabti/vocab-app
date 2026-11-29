import { Suspense } from "react";
import LogoutButton from "@/components/app/logout-button";
import { requireUser } from "@/lib/auth";

const headerClass = `
  sticky top-0 z-10 flex flex-col gap-3 border-b bg-background/95 backdrop-blur
  px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]
  pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]
  sm:flex-row sm:items-center sm:justify-between sm:px-6
`;

// Request-time work lives here, inside a Suspense boundary.
async function UserHeader() {
  const user = await requireUser();

  return (
    <header className={headerClass}>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">Signed in as</p>
        <p className="truncate text-base font-medium" title={user.email}>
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
        <p className="text-xs text-muted-foreground">Signed in as</p>
        <div className="h-6 w-48 animate-pulse rounded bg-muted" />
      </div>
      <div className="h-11 w-full sm:h-10 sm:w-28" />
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
