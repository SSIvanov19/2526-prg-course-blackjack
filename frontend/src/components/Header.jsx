import React from "react";

export default function Header() {
  return (
    <header className="text-center mb-10">
      <div className="flex items-center justify-center gap-3">
        <span className="text-5xl drop-shadow-lg">🃏</span>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-br from-white to-white/70 bg-clip-text text-transparent">
          Blackjack
        </h1>
      </div>
      <div className="mt-2 text-slate-400 text-sm uppercase tracking-widest">
        Multiplayer • Real-time • Beat the Dealer
      </div>
    </header>
  );
}
