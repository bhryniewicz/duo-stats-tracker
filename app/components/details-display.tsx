import type { DuoDetails } from "../lib/types";
import { StatCard } from "./stat-card";
import { WinRateBar } from "./win-rate-bar";
import { DuoCombos } from "./duo-combos";
import { ChampionStats } from "./champion-stats";
import { MatchHistory } from "./match-history";

export function DetailsDisplay({ data }: { data: DuoDetails }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
      {/* Left sidebar */}
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Games" value={data.totalGames} />
          <StatCard
            label="Win Rate"
            value={`${data.winRate.toFixed(1)}%`}
            className={data.winRate >= 50 ? "text-green-400" : "text-red-400"}
          />
          <StatCard label="Wins" value={data.wins} className="text-green-400" />
          <StatCard label="Losses" value={data.losses} className="text-red-400" />
        </div>

        {data.totalGames > 0 && (
          <WinRateBar winRate={data.winRate} wins={data.wins} losses={data.losses} />
        )}

        {data.duoCombos.length > 0 && <DuoCombos combos={data.duoCombos} />}
      </div>

      {/* Right main content */}
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ChampionStats
            title={`${data.player1Name}'s Champions`}
            champions={data.player1Champions}
          />
          <ChampionStats
            title={`${data.player2Name}'s Champions`}
            champions={data.player2Champions}
          />
        </div>

        <MatchHistory
          matches={data.sharedMatches}
          player1Name={data.player1Name}
          player2Name={data.player2Name}
        />
      </div>
    </div>
  );
}
