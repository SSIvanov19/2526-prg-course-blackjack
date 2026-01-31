import json
from typing import Dict, Set

from fastapi import WebSocket


class ConnectionManager:
    def __init__(self) -> None:
        self.active: Dict[str, Set[WebSocket]] = {}

    async def connect(self, lobby_code: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active.setdefault(lobby_code, set()).add(websocket)

    def disconnect(self, lobby_code: str, websocket: WebSocket) -> None:
        if lobby_code in self.active:
            self.active[lobby_code].discard(websocket)
            if not self.active[lobby_code]:
                self.active.pop(lobby_code, None)

    async def broadcast(self, lobby_code: str, message: dict) -> None:
        if lobby_code not in self.active:
            return
        data = json.dumps(message)
        dead = []
        for ws in self.active[lobby_code]:
            try:
                await ws.send_text(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(lobby_code, ws)


connection_manager = ConnectionManager()
