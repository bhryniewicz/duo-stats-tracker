"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { triggerSync } from "../lib/sync-action";

export function BackgroundSync() {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Auto-sync on mount
  useEffect(() => {
    runSync(false);
  }, []);

  function runSync(force: boolean) {
    setSyncing(true);
    setResult(null);
    triggerSync(force)
      .then((res) => {
        if (res.newMatches > 0) {
          setResult(`Synced ${res.newMatches} new matches`);
          startTransition(() => router.refresh());
        } else {
          setResult("Up to date");
        }
      })
      .catch(() => {
        setResult("Sync failed");
      })
      .finally(() => setSyncing(false));
  }

  return (
    <div className="fixed bottom-4 right-4 flex items-center gap-2 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-sm text-zinc-400">
      {syncing || isPending ? (
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-yellow-400 animate-pulse" />
          Checking for new matches...
        </span>
      ) : (
        <>
          {result && (
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              {result}
            </span>
          )}
          <button
            onClick={() => runSync(true)}
            className="ml-2 px-2 py-1 rounded bg-zinc-700 hover:bg-zinc-600 text-zinc-300 transition-colors"
          >
            Refresh
          </button>
        </>
      )}
    </div>
  );
}
