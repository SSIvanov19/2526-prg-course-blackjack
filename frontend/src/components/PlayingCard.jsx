import React from "react";

const SUIT_SYMBOLS = {
  S: "♠",
  H: "♥",
  D: "♦",
  C: "♣",
};

const SUIT_COLORS = {
  S: "text-slate-800",
  H: "text-red-600",
  D: "text-red-600",
  C: "text-slate-800",
};

function parseCard(cardStr) {
  if (!cardStr || cardStr === "??") {
    return { rank: "?", suit: "?", isHidden: true };
  }
  // Handle 10 specially (2 char rank)
  if (cardStr.startsWith("10")) {
    return { rank: "10", suit: cardStr.slice(2), isHidden: false };
  }
  return { rank: cardStr.slice(0, -1), suit: cardStr.slice(-1), isHidden: false };
}

export default function PlayingCard({ card, size = "medium" }) {
  const { rank, suit, isHidden } = parseCard(card);

  const sizeClasses = size === "medium" ? "w-16 h-24 sm:w-[70px] sm:h-[100px]" : "w-14 h-20";

  if (isHidden) {
    return (
      <div className={`${sizeClasses} rounded-lg relative shadow-xl transition-transform duration-200`}>
        <div className="playing-card-back">
          <div className="playing-card-pattern"></div>
        </div>
      </div>
    );
  }

  const symbol = SUIT_SYMBOLS[suit] || suit;
  const colorClass = SUIT_COLORS[suit] || "text-slate-800";

  return (
    <div className={`${sizeClasses} rounded-lg relative shadow-xl transition-transform duration-200`}>
      <div className="playing-card-inner">
        {/* Top corner */}
        <div className={`absolute top-1.5 left-1.5 flex flex-col items-center leading-none ${colorClass}`}>
          <span className="text-sm font-extrabold">{rank}</span>
          <span className="text-xs">{symbol}</span>
        </div>
        {/* Center suit */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <span className={`text-3xl opacity-90 ${colorClass}`}>{symbol}</span>
        </div>
        {/* Bottom corner */}
        <div className={`absolute bottom-1.5 right-1.5 flex flex-col items-center leading-none rotate-180 ${colorClass}`}>
          <span className="text-sm font-extrabold">{rank}</span>
          <span className="text-xs">{symbol}</span>
        </div>
      </div>
    </div>
  );
}
