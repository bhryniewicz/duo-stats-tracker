import type { DuoOverview, PlayerRank } from "../lib/types";
import { StatCard } from "./stat-card";
import { RankDisplay } from "./rank-display";

export function OverviewDisplay({
  data,
  ranks,
}: {
  data: DuoOverview;
  ranks: PlayerRank[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-zinc-400">
        {data.player1.gameName} & {data.player2.gameName}
      </p>
      <RankDisplay ranks={ranks} />
    </div>
  );
}
