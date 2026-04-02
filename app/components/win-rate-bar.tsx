export function WinRateBar({ winRate, wins, losses }: { winRate: number; wins: number; losses: number }) {
  return (
    <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
      <div className="flex h-6 rounded-full overflow-hidden">
        <div
          className="bg-green-500 transition-all"
          style={{ width: `${winRate}%` }}
        />
        <div
          className="bg-red-500 transition-all"
          style={{ width: `${100 - winRate}%` }}
        />
      </div>
      <div className="flex justify-between text-sm text-zinc-400 mt-1">
        <span>{wins}W</span>
        <span>{losses}L</span>
      </div>
    </div>
  );
}
