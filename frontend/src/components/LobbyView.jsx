import React from "react";
import GameTable from "./GameTable";

export default function LobbyView({
  session,
  state,
  game,
  isHost,
  isYourTurn,
  canRestart,
  onStart,
  onHit,
  onStand,
  onRestart,
  onLeave,
}) {
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 px-5 py-4 bg-white/[0.03] border border-white/[0.08] rounded-2xl">
        <div className="flex items-center gap-5">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-widest text-slate-400">Lobby</span>
            <span className="text-2xl font-extrabold tracking-widest text-green-400">{state.lobby_code}</span>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2 bg-white/[0.06] rounded-full font-semibold">
            <span>👤</span>
            {session.username}
          </div>
        </div>
        <button
          className="px-4 py-2 rounded-xl font-bold text-sm bg-transparent text-slate-400 border-none hover:text-slate-100 hover:bg-white/5 transition-all"
          onClick={onLeave}
        >
          Leave Lobby
        </button>
      </div>

      {/* Players list */}
      <div className="p-5 bg-white/[0.03] border border-white/[0.08] rounded-2xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-400 mb-4">
          <span>👥</span>
          Players ({state.players?.length || 0})
        </div>
        <div className="flex flex-wrap gap-2.5">
          {state.players?.map((p) => (
            <div
              key={p.player_id}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full border ${
                p.player_id === session.playerId
                  ? "border-green-400 bg-green-400/10"
                  : "border-white/[0.08] bg-white/[0.06]"
              }`}
            >
              <span className="w-7 h-7 flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-500 rounded-full text-xs font-bold">
                {p.username.charAt(0).toUpperCase()}
              </span>
              <span className="font-semibold">{p.username}</span>
              {p.player_id === state.host_id && (
                <span className="px-2 py-0.5 bg-gradient-to-br from-amber-500 to-amber-600 text-amber-950 rounded-full text-[10px] font-bold uppercase tracking-wide">
                  Host
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Waiting / Start */}
      {!game && (
        <div className="text-center py-10 px-5 bg-white/[0.03] border border-white/[0.08] rounded-2xl">
          {isHost ? (
            <>
              <p className="mb-5 text-lg text-slate-400">Ready to start?</p>
              <button
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl font-bold text-base bg-gradient-to-br from-green-400 to-green-500 text-green-950 border border-green-400 shadow-lg shadow-green-500/30 hover:translate-y-[-2px] hover:shadow-xl hover:shadow-green-500/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                onClick={onStart}
                disabled={(state.players?.length || 0) < 1}
              >
                <span>🎴</span>
                Deal Cards
              </button>
            </>
          ) : (
            <div className="inline-flex items-center gap-2.5 text-base text-slate-400">
              <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
              Waiting for host to start the game...
            </div>
          )}
        </div>
      )}

      {/* Game table */}
      {game && (
        <GameTable
          game={game}
          session={session}
          isYourTurn={isYourTurn}
          canRestart={canRestart}
          onHit={onHit}
          onStand={onStand}
          onRestart={onRestart}
        />
      )}
    </div>
  );
}
