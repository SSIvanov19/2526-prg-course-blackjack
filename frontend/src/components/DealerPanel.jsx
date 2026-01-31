import React from "react";
import Hand from "./Hand";

export default function DealerPanel({ dealer, gameStatus }) {
  const { hand, total, hidden } = dealer;
  const dealerBusted = !hidden && total > 21;

  return (
    <div className="bg-black/30 border border-white/10 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-lg font-bold">
          <span className="text-2xl">🎰</span>
          Dealer
        </div>
        <div className="flex items-center gap-2.5">
          {hidden ? (
            <span className="text-3xl font-extrabold">??</span>
          ) : (
            <>
              <span className="text-3xl font-extrabold">{total}</span>
              {dealerBusted && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-red-500/20 text-red-300 border border-red-500/40">
                  Bust!
                </span>
              )}
            </>
          )}
        </div>
      </div>
      <Hand cards={hand} />
      {gameStatus === "dealer" && (
        <div className="flex items-center gap-2.5 mt-4 text-slate-400 text-sm">
          <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
          Dealer is drawing...
        </div>
      )}
    </div>
  );
}
