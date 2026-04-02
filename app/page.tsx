import { Suspense } from "react";
import { getDuoOverview, getDuoDetails, getRanks } from "./lib/data";
import { OverviewDisplay } from "./components/overview-display";
import { DetailsDisplay } from "./components/details-display";
import { BackgroundSync } from "./components/background-sync";

export default async function Home() {
  // These are cached — resolved at build time / from cache, no loading state
  const [overview, ranks] = await Promise.all([getDuoOverview(), getRanks()]);

  console.log("Overview:", overview);
  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-950 text-zinc-100 font-sans">
      <header className="w-full border-b border-zinc-800 py-6">
        <h1 className="text-center text-3xl font-bold tracking-tight">
          2Grubasy - czyli najlepsze duo pod słońcem
        </h1>
        <p className="text-center text-zinc-400 mt-1">Duo Stats Tracker</p>
      </header>
      <main className="w-full max-w-7xl px-4 py-8 flex flex-col gap-6">
        {/* Static: renders instantly from cache, never shows skeleton */}
        <OverviewDisplay data={overview} ranks={ranks} />

        {/* Dynamic: streams in after, shows skeleton while loading */}
        <Suspense fallback={<DetailsSkeleton />}>
          <DetailsContent />
        </Suspense>
      </main>
      <BackgroundSync />
    </div>
  );
}

async function DetailsContent() {
  const data = await getDuoDetails();
  return <DetailsDisplay data={data} />;
}

function DetailsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-zinc-900 rounded-xl p-4 border border-zinc-800 h-20 animate-pulse"
            />
          ))}
        </div>
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 h-12 animate-pulse" />
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 h-48 animate-pulse" />
      </div>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-zinc-900 rounded-xl border border-zinc-800 h-48 animate-pulse" />
          <div className="bg-zinc-900 rounded-xl border border-zinc-800 h-48 animate-pulse" />
        </div>
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 h-64 animate-pulse" />
      </div>
    </div>
  );
}
