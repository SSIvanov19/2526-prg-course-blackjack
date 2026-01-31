const STORAGE_KEY = "blackjack_session";

export function saveSession({ lobbyCode, playerId, username }) {
  const payload = { lobbyCode, playerId, username };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function loadSession() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.warn("Failed to parse session", err);
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}
