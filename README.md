# Blackjack (FastAPI + React)

In-memory multiplayer blackjack with FastAPI backend and React (Vite) frontend. Players create/join lobbies, the server assigns `player_id` and stores `username`, and the table syncs over WebSockets.

## Stack
- FastAPI + uvicorn
- In-memory lobby/game manager (no database)
- WebSockets for live state pushes
- React + Vite for UI

## Running the backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

## Running the frontend
```bash
cd frontend
npm install
npm run dev  # defaults to http://localhost:5173
```

Set `VITE_API_BASE` in `.env` if the backend is not at `http://localhost:8000`.

## How it works
- `POST /lobbies` creates a lobby and host player; returns `lobby_code` and `player_id`.
- `POST /lobbies/{code}/join` joins a lobby with a username; returns `player_id`.
- `POST /lobbies/{code}/start|hit|stand` drives gameplay (dealer auto-plays at 17+).
- `GET /lobbies/{code}` retrieves current snapshot.
- `GET /lobbies/{code}/reconnect?player_id=...` checks if a stored session can resume.
- `WS /ws/lobbies/{code}?player_id=...` streams `state_update` events for that lobby.

Client stores `lobby_code`, `player_id`, and `username` in `localStorage` to reconnect.

## Notes
- All state lives in memory; restarting the server wipes lobbies and games.
- Dealer hits until 17+, hides the hole card until dealer turn.
- Multiple players in a lobby act in order; after all stand/bust, dealer resolves results.
