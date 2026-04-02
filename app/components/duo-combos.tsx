import Image from "next/image";
import { championImageUrl } from "./champion-image";
import type { DuoCombo } from "../lib/types";

export function DuoCombos({ combos }: { combos: DuoCombo[] }) {
  return (
    <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
      <h3 className="text-lg font-semibold px-4 py-3 border-b border-zinc-800">
        Best Duo Combos
      </h3>
      <div className="divide-y divide-zinc-800/50">
        {combos.slice(0, 3).map((combo) => (
          <div
            key={`${combo.champion1}-${combo.champion2}`}
            className="flex items-center gap-4 px-4 py-3"
          >
            <div className="flex items-center gap-2">
              <Image
                src={championImageUrl(combo.champion1)}
                alt={combo.champion1}
                width={36}
                height={36}
                className="rounded-md"
              />
              <span className="text-zinc-400 text-sm">+</span>
              <Image
                src={championImageUrl(combo.champion2)}
                alt={combo.champion2}
                width={36}
                height={36}
                className="rounded-md"
              />
            </div>

            <div className="flex gap-3 text-sm text-zinc-400">
              <span>{combo.games}G</span>
              <span className="text-green-400">{combo.wins}W</span>
              <span className="text-red-400">{combo.games - combo.wins}L</span>
              <span
                className={
                  combo.winRate >= 50 ? "text-green-400" : "text-red-400"
                }
              >
                {combo.winRate.toFixed(0)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
