const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

const headers = {
  "Content-Type": "application/json",
};

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers,
    ...options,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message = data.detail || data.error || res.statusText;
    throw new Error(message);
  }
  return res.json();
}

export async function createLobby(username) {
  return request(`/lobbies`, {
    method: "POST",
    body: JSON.stringify({ username }),
  });
}

export async function joinLobby(code, username) {
  return request(`/lobbies/${code}/join`, {
    method: "POST",
    body: JSON.stringify({ username }),
  });
}

export async function startGame(code, player_id) {
  return request(`/lobbies/${code}/start`, {
    method: "POST",
    body: JSON.stringify({ player_id }),
  });
}

export async function hit(code, player_id) {
  return request(`/lobbies/${code}/hit`, {
    method: "POST",
    body: JSON.stringify({ player_id }),
  });
}

export async function stand(code, player_id) {
  return request(`/lobbies/${code}/stand`, {
    method: "POST",
    body: JSON.stringify({ player_id }),
  });
}

export async function lobbyState(code) {
  return request(`/lobbies/${code}`);
}

export async function reconnectAllowed(code, player_id) {
  return request(`/lobbies/${code}/reconnect?player_id=${encodeURIComponent(player_id)}`);
}

export function openLobbySocket(code, player_id, onMessage, onClose) {
  const wsUrl = `${API_BASE.replace(/^http/, "ws")}/ws/lobbies/${code}?player_id=${encodeURIComponent(
    player_id
  )}`;
  const socket = new WebSocket(wsUrl);
  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage?.(data);
    } catch (err) {
      console.error("Failed to parse WS message", err);
    }
  };
  socket.onclose = () => onClose?.();
  return socket;
}
