import { LoginForm } from "@/components/layouts/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-1 items-center justify-center">
        <LoginForm />
      </div>
      <footer className="pt-6 text-center text-xs text-muted-foreground">
        <p>
          made by <strong>@sarabti</strong>
        </p>
        <a
          href="https://github.com/sarabti"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4"
        >
          github.com/sarabti
        </a>
      </footer>
    </main>
  );
}
