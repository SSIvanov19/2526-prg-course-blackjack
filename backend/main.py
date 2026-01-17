import uvicorn
from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from manager import lobby_manager
from ws_manager import connection_manager


class CreateLobbyRequest(BaseModel):
    username: str


class JoinLobbyRequest(BaseModel):
    username: str


class PlayerActionRequest(BaseModel):
    player_id: str


app = FastAPI(title="Blackjack Lobby Server", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _error(value_error: ValueError):
    raise HTTPException(status_code=400, detail=str(value_error))


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/lobbies")
def create_lobby(body: CreateLobbyRequest):
    try:
        lobby, host = lobby_manager.create_lobby(body.username)
        return {"lobby_code": lobby.code, "player_id": host.player_id, "username": host.username}
    except ValueError as ve:
        _error(ve)


@app.post("/lobbies/{code}/join")
def join_lobby(code: str, body: JoinLobbyRequest):
    try:
        player = lobby_manager.join_lobby(code, body.username)
        lobby = lobby_manager.get_lobby(code)
        return {
            "lobby_code": code,
            "player_id": player.player_id,
            "username": player.username,
            "state": lobby.to_public_dict(),
        }
    except ValueError as ve:
        _error(ve)


@app.get("/lobbies/{code}")
def lobby_state(code: str):
    try:
        lobby = lobby_manager.get_lobby(code)
        return lobby.to_public_dict()
    except ValueError as ve:
        _error(ve)


@app.get("/lobbies/{code}/reconnect")
def reconnect_allowed(code: str, player_id: str):
    allowed = lobby_manager.reconnect_allowed(code, player_id)
    return {"allowed": allowed}


@app.post("/lobbies/{code}/start")
def start_game(code: str, body: PlayerActionRequest):
    try:
        game = lobby_manager.start_game(code, body.player_id)
        return game.to_public_dict()
    except ValueError as ve:
        _error(ve)


@app.post("/lobbies/{code}/hit")
def hit(code: str, body: PlayerActionRequest):
    try:
        game = lobby_manager.hit(code, body.player_id)
        return game.to_public_dict()
    except ValueError as ve:
        _error(ve)


@app.post("/lobbies/{code}/stand")
def stand(code: str, body: PlayerActionRequest):
    try:
        game = lobby_manager.stand(code, body.player_id)
        return game.to_public_dict()
    except ValueError as ve:
        _error(ve)


@app.websocket("/ws/lobbies/{code}")
async def websocket_lobby(code: str, websocket: WebSocket, player_id: str):
    # Require player to belong to lobby
    if not lobby_manager.reconnect_allowed(code, player_id):
        await websocket.close(code=4401)
        return
    await connection_manager.connect(code, websocket)
    try:
        # Send initial state
        lobby = lobby_manager.get_lobby(code)
        await connection_manager.broadcast(code, {"type": "state_update", "state": lobby.to_public_dict()})
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        connection_manager.disconnect(code, websocket)
    finally:
        lobby = lobby_manager.get_lobby(code)
        await connection_manager.broadcast(code, {"type": "state_update", "state": lobby.to_public_dict()})


def broadcast_state(code: str):
    lobby = lobby_manager.get_lobby(code)
    return connection_manager.broadcast(code, {"type": "state_update", "state": lobby.to_public_dict()})


# Hook into game-changing endpoints to push updates
@app.middleware("http")
async def broadcast_on_change(request, call_next):  # type: ignore
    response = await call_next(request)
    # Only broadcast after mutating lobby routes
    if request.method in {"POST", "PATCH", "DELETE"} and request.url.path.startswith("/lobbies") and response.status_code < 400:
        parts = request.url.path.split("/")
        if len(parts) > 2 and parts[2]:
            code = parts[2]
            await broadcast_state(code)
    return response


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
