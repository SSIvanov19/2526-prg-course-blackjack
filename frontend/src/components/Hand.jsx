import React from "react";
import PlayingCard from "./PlayingCard";

export default function Hand({ cards, overlap = true }) {
  if (!cards || cards.length === 0) {
    return <div className="text-slate-400 italic p-5">No cards</div>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {cards.map((card, idx) => (
        <div
          key={`${card}-${idx}`}
          className={`transition-transform duration-200 hover:-translate-y-2 hover:z-10 ${overlap && idx !== cards.length - 1 ? "-mr-6 sm:-mr-7" : ""}`}
          style={{ zIndex: idx }}
        >
          <PlayingCard card={card} />
        </div>
      ))}
    </div>
  );
}
