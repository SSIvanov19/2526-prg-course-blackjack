import React, { useEffect, useRef, useState } from "react";
import {
  createLobby,
  hit,
  joinLobby,
  lobbyState,
  openLobbySocket,
  reconnectAllowed,
  stand,
  startGame,
} from "./api";
import { clearSession, loadSession, saveSession } from "./state/session";
import Header from "./components/Header";
import Alert from "./components/Alert";
import LobbyControls from "./components/LobbyControls";
import LobbyView from "./components/LobbyView";

const initialForm = { username: "", lobbyCode: "" };

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [session, setSession] = useState(() => loadSession());
  const [state, setState] = useState(null);
  const [status, setStatus] = useState("");
  const socketRef = useRef(null);

  const game = state?.game || null;
  const isHost = session && state && state.host_id === session.playerId;
  const isYourTurn = game && game.current_player_id === session?.playerId && game.status === "playing";
  const canRestart = isHost && game && game.status === "finished";

  useEffect(() => {
    if (!session?.lobbyCode || !session?.playerId) return;
    let cancelled = false;
    (async () => {
      try {
        const allowed = await reconnectAllowed(session.lobbyCode, session.playerId);
        if (!allowed.allowed) {
          clearSession();
          setSession(null);
          return;
        }
        const snap = await lobbyState(session.lobbyCode);
        if (!cancelled) {
          setState(snap);
          attachSocket(session.lobbyCode, session.playerId);
        }
      } catch (err) {
        console.error(err);
        setStatus("Reconnect failed; please rejoin.");
        clearSession();
        setSession(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const attachSocket = (code, playerId) => {
    if (socketRef.current) {
      socketRef.current.close();
    }
    const socket = openLobbySocket(
      code,
      playerId,
      (msg) => {
        if (msg.type === "state_update") {
          setState(msg.state);
        }
      },
      () => {
        setStatus("Disconnected from lobby. Attempting reconnect...");
      }
    );
    socketRef.current = socket;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setStatus("");
    try {
      const res = await createLobby(form.username.trim());
      const sess = { lobbyCode: res.lobby_code, playerId: res.player_id, username: res.username };
      setSession(sess);
      saveSession(sess);
      const snap = await lobbyState(res.lobby_code);
      setState(snap);
      attachSocket(res.lobby_code, res.player_id);
    } catch (err) {
      setStatus(err.message);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setStatus("");
    try {
      const res = await joinLobby(form.lobbyCode.trim().toUpperCase(), form.username.trim());
      const sess = { lobbyCode: res.lobby_code, playerId: res.player_id, username: res.username };
      setSession(sess);
      saveSession(sess);
      setState(res.state);
      attachSocket(res.lobby_code, res.player_id);
    } catch (err) {
      setStatus(err.message);
    }
  };

  const handleStart = async () => {
    if (!session || !state) return;
    try {
      await startGame(session.lobbyCode, session.playerId);
    } catch (err) {
      setStatus(err.message);
    }
  };

  const handleRestart = async () => {
    if (!session || !state) return;
    try {
      await startGame(session.lobbyCode, session.playerId);
      setStatus("");
    } catch (err) {
      setStatus(err.message);
    }
  };

  const handleHit = async () => {
    if (!session) return;
    try {
      await hit(session.lobbyCode, session.playerId);
    } catch (err) {
      setStatus(err.message);
    }
  };

  const handleStand = async () => {
    if (!session) return;
    try {
      await stand(session.lobbyCode, session.playerId);
    } catch (err) {
      setStatus(err.message);
    }
  };

  const handleLeave = () => {
    clearSession();
    setSession(null);
    setState(null);
    setStatus("");
    if (socketRef.current) socketRef.current.close();
  };

  const inLobby = session && state;

  return (
    <div className="max-w-5xl mx-auto px-5 py-8 pb-20">
      <Header />
      <Alert message={status} onDismiss={() => setStatus("")} />

      {!inLobby && (
        <LobbyControls
          form={form}
          onFormChange={setForm}
          onCreate={handleCreate}
          onJoin={handleJoin}
        />
      )}

      {inLobby && (
        <LobbyView
          session={session}
          state={state}
          game={game}
          isHost={isHost}
          isYourTurn={isYourTurn}
          canRestart={canRestart}
          onStart={handleStart}
          onHit={handleHit}
          onStand={handleStand}
          onRestart={handleRestart}
          onLeave={handleLeave}
        />
      )}
    </div>
  );
}
