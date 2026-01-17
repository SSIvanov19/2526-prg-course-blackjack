import React from "react";
import DealerPanel from "./DealerPanel";
import PlayerPanel from "./PlayerPanel";

export default function GameTable({
  game,
  session,
  isYourTurn,
  canRestart,
  onHit,
  onStand,
  onRestart,
}) {
  const dealer = game.dealer || {};
  const controlsVisible = isYourTurn && game.status === "playing";

  return (
    <div className="flex flex-col gap-6">
      {/* Felt table */}
      <div className="game-felt">
        <div className="mb-7">
          <DealerPanel dealer={dealer} gameStatus={game.status} />
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-white/15"></div>
          <span className="text-xs font-semibold uppercase tracking-widest text-white/40">Players</span>
          <div className="flex-1 h-px bg-white/15"></div>
        </div>

        {/* Players grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {game.players.map((p) => (
            <PlayerPanel
              key={p.player_id}
              player={p}
              isYou={p.player_id === session.playerId}
              isCurrentTurn={game.current_player_id === p.player_id}
              gameStatus={game.status}
            />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 flex-wrap">
        {controlsVisible && (
          <>
            <button
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30 hover:translate-y-[-2px] hover:shadow-xl transition-all"
              onClick={onHit}
            >
              <span>🃏</span>
              Hit
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-br from-amber-500 to-amber-600 text-amber-950 shadow-lg shadow-amber-500/30 hover:translate-y-[-2px] hover:shadow-xl transition-all"
              onClick={onStand}
            >
              <span>✋</span>
              Stand
            </button>
          </>
        )}
        {!controlsVisible && game.status === "playing" && (
          <div className="flex items-center gap-3 px-6 py-4 bg-white/[0.06] rounded-2xl">
            <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
            Waiting for other players...
          </div>
        )}
        {game.status === "finished" && (
          <div className="flex items-center gap-3 px-6 py-4 bg-white/[0.06] rounded-2xl">
            <span className="font-semibold text-slate-400">Round Complete</span>
            {canRestart && (
              <button
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-br from-green-400 to-green-500 text-green-950 shadow-lg shadow-green-500/30 hover:translate-y-[-2px] hover:shadow-xl transition-all"
                onClick={onRestart}
              >
                <span>🔄</span>
                Play Again
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
