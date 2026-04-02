import Image from "next/image";
import { championImageUrl } from "./champion-image";
import type { SharedMatch } from "../lib/types";

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function MatchHistory({
  matches,
  player1Name,
  player2Name,
}: {
  matches: SharedMatch[];
  player1Name: string;
  player2Name: string;
}) {
  const sameTeamMatches = matches.filter((m) => m.sameTeam);

  return (
    <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
      <h3 className="text-lg font-semibold px-4 py-3 border-b border-zinc-800 mb-2">
        Match History ({sameTeamMatches.length} games together)
      </h3>
      <div className="space-y-2">
        {sameTeamMatches
          .sort((a, b) => b.gameCreation - a.gameCreation)
          .slice(0, 20)
          .map((match) => (
            <MatchRow
              key={match.matchId}
              match={match}
              player1Name={player1Name}
              player2Name={player2Name}
            />
          ))}
        {sameTeamMatches.length === 0 && (
          <p className="px-4 py-8 text-center text-zinc-500">
            No games found where both players were on the same team.
          </p>
        )}
      </div>
    </div>
  );
}

function MatchRow({
  match,
  player1Name,
  player2Name,
}: {
  match: SharedMatch;
  player1Name: string;
  player2Name: string;
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3 border-l-4 rounded-tl-sm rounded-bl-sm ${
        match.win
          ? "border-l-green-500 bg-green-500/10"
          : "border-l-red-500 bg-red-500/10"
      }`}
    >
      <div className="flex items-center gap-2 min-w-[100px]">
        <span
          className={`text-sm font-bold ${match.win ? "text-green-400" : "text-red-400"}`}
        >
          {match.win ? "WIN" : "LOSS"}
        </span>
        <span className="text-xs text-zinc-500">
          {formatDuration(match.gameDuration)}
        </span>
      </div>

      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-1">
        <PlayerLine name={player1Name} participant={match.player1} />
        <PlayerLine name={player2Name} participant={match.player2} />
      </div>

      <div className="text-xs text-zinc-500 whitespace-nowrap">
        {formatDate(match.gameCreation)}
      </div>
    </div>
  );
}

function PlayerLine({
  name,
  participant,
}: {
  name: string;
  participant: SharedMatch["player1"];
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Image
        src={championImageUrl(participant.championName)}
        alt={participant.championName}
        width={24}
        height={24}
        className="rounded-sm"
      />
      <span className="text-zinc-400 w-20 truncate">{name}</span>
      <span className="text-zinc-400">
        {participant.kills}/{participant.deaths}/{participant.assists}
      </span>
      <span className="text-zinc-500 text-xs">
        {participant.totalMinionsKilled} CS
      </span>
    </div>
  );
}
