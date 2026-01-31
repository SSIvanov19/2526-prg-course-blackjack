import React from "react";
import Hand from "./Hand";

export default function PlayerPanel({
  player,
  isYou,
  isCurrentTurn,
  gameStatus,
}) {
  const { username, total, stood, busted, result, hand } = player;

  const panelClasses = `
    bg-black/25 border-2 rounded-2xl p-4 transition-all duration-200
    ${isYou ? "border-green-400/40 bg-green-400/5" : "border-white/[0.08]"}
    ${isCurrentTurn ? "border-green-400 shadow-[0_0_30px_rgba(74,222,128,0.2)]" : ""}
  `;

  return (
    <div className={panelClasses}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-base font-bold">
          {username}
          {isYou && (
            <span className="px-2 py-0.5 bg-green-400 text-green-950 rounded-full text-[10px] font-bold uppercase">
              You
            </span>
          )}
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Total</span>
          <span className="text-2xl font-extrabold">{total}</span>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap mb-3 min-h-[28px]">
        {busted && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-red-500/20 text-red-300 border border-red-500/40">
            Busted!
          </span>
        )}
        {stood && !busted && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-blue-500/20 text-blue-300 border border-blue-500/40">
            Stood
          </span>
        )}
        {isCurrentTurn && gameStatus === "playing" && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-green-500/20 text-green-300 border border-green-500/40 animate-pulse-glow">
            Your turn
          </span>
        )}
        {result && gameStatus === "finished" && (
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wide border ${
            result === "win" ? "bg-green-500/20 text-green-300 border-green-500/40" :
            result === "lose" ? "bg-red-500/20 text-red-300 border-red-500/40" :
            "bg-amber-500/20 text-amber-300 border-amber-500/40"
          }`}>
            {result === "win" && "🎉 Winner!"}
            {result === "lose" && "😔 Lost"}
            {result === "push" && "🤝 Push"}
          </span>
        )}
      </div>

      <Hand cards={hand} />
    </div>
  );
}
