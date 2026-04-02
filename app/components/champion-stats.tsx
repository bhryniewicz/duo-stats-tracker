import Image from "next/image";
import { championImageUrl } from "./champion-image";

export function ChampionStats({
  title,
  champions,
}: {
  title: string;
  champions: Record<string, { games: number; wins: number }>;
}) {
  const sorted = Object.entries(champions).sort(([, a], [, b]) =>
    b.games !== a.games ? b.games - a.games : b.wins - a.wins,
  );

  return (
    <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
      <h3 className="text-base font-semibold px-4 py-3 border-b border-zinc-800">
        {title}
      </h3>
      <div className="divide-y divide-zinc-800/50">
        {sorted.map(([name, stats]) => {
          const wr = (stats.wins / stats.games) * 100;
          return (
            <div
              key={name}
              className="flex items-center justify-between px-4 py-2"
            >
              <div className="flex items-center gap-2">
                <Image
                  src={championImageUrl(name)}
                  alt={name}
                  width={28}
                  height={28}
                  className="rounded-md"
                />
                <span className="font-medium">{name}</span>
              </div>
              <div className="flex gap-3 text-sm text-zinc-400">
                <span>{stats.games}G</span>
                <span className="text-green-400">{stats.wins}W</span>
                <span className="text-red-400">
                  {stats.games - stats.wins}L
                </span>
                <span className={wr >= 50 ? "text-green-400" : "text-red-400"}>
                  {wr.toFixed(0)}%
                </span>
              </div>
            </div>
          );
        })}
        {sorted.length === 0 && (
          <p className="px-4 py-4 text-sm text-zinc-500">No data</p>
        )}
      </div>
    </div>
  );
}
