import React from "react";

export default function LobbyControls({
  form,
  onFormChange,
  onCreate,
  onJoin,
}) {
  return (
    <div className="bg-white/[0.03] border border-white/[0.08] rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
      <div className="text-center mb-7">
        <h2 className="text-2xl md:text-3xl font-bold mb-1">Join the Table</h2>
        <p className="text-slate-400 text-sm">Create a new lobby or join an existing one</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-7">
        <div>
          <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Your Name
          </label>
          <input
            className="w-full px-4 py-3.5 rounded-xl border border-white/[0.08] bg-black/30 text-slate-100 text-base placeholder:text-white/30 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20 transition-all"
            value={form.username}
            onChange={(e) => onFormChange({ ...form, username: e.target.value })}
            placeholder="Enter your name"
          />
        </div>

        <div>
          <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Lobby Code
          </label>
          <input
            className="w-full px-4 py-3.5 rounded-xl border border-white/[0.08] bg-black/30 text-slate-100 text-base placeholder:text-white/30 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20 transition-all"
            value={form.lobbyCode}
            onChange={(e) => onFormChange({ ...form, lobbyCode: e.target.value.toUpperCase() })}
            placeholder="e.g. ABC12"
            maxLength={5}
          />
          <span className="block mt-1.5 text-xs text-slate-500">Leave empty to create a new lobby</span>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <button
          className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl font-bold text-base bg-gradient-to-br from-green-400 to-green-500 text-green-950 border border-green-400 shadow-lg shadow-green-500/30 hover:translate-y-[-2px] hover:shadow-xl hover:shadow-green-500/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
          onClick={onCreate}
          disabled={!form.username.trim()}
        >
          <span>🎲</span>
          Create Lobby
        </button>
        <button
          className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl font-bold text-base bg-white/[0.06] text-slate-100 border border-white/[0.08] hover:bg-white/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={onJoin}
          disabled={!form.username.trim() || !form.lobbyCode.trim()}
        >
          <span>🚪</span>
          Join Lobby
        </button>
      </div>
    </div>
  );
}
