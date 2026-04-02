import type { PlayerRank } from "../lib/types";

const TIER_COLORS: Record<string, string> = {
  IRON: "text-gray-400",
  BRONZE: "text-amber-700",
  SILVER: "text-gray-300",
  GOLD: "text-yellow-400",
  PLATINUM: "text-teal-300",
  EMERALD: "text-emerald-400",
  DIAMOND: "text-blue-400",
  MASTER: "text-purple-400",
  GRANDMASTER: "text-red-400",
  CHALLENGER: "text-yellow-300",
};

export function RankDisplay({ ranks }: { ranks: PlayerRank[] }) {
  if (ranks.length === 0) return null;

  return (
    <div className="flex flex-wrap justify-center gap-4">
      {ranks.map((r) => (
        <div
          key={r.displayName}
          className="bg-zinc-900 rounded-xl border border-zinc-800 px-4 py-3 flex items-center gap-3"
        >
          <div className="flex flex-col">
            <span className="text-sm text-zinc-400">{r.displayName}</span>
            {r.tier ? (
              <span className={`text-lg font-bold ${TIER_COLORS[r.tier] ?? "text-zinc-100"}`}>
                {r.tier} {r.rank} — {r.lp} LP
              </span>
            ) : (
              <span className="text-lg font-bold text-zinc-500">Unranked</span>
            )}
          </div>
          {r.tier && (
            <span className="text-xs text-zinc-500">
              {r.wins}W {r.losses}L
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
