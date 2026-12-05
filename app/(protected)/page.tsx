import { HomeTabs } from "@/components/app/home-tabs";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Vocan App
      </h1>
      <HomeTabs />
    </div>
  );
}
