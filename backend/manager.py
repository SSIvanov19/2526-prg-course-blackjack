import random
import string
from typing import Dict, Optional, Tuple

from game import Game, PlayerState, new_player


class Lobby:
    def __init__(self, code: str, host: PlayerState):
        self.code = code
        self.host_id = host.player_id
        self.players: Dict[str, PlayerState] = {host.player_id: host}
        self.player_order = [host.player_id]
        self.game: Optional[Game] = None

    def add_player(self, player: PlayerState) -> PlayerState:
        if self.game and self.game.status in {"playing", "dealer"}:
            raise ValueError("Game already in progress")
        self.players[player.player_id] = player
        self.player_order.append(player.player_id)
        return player

    def ensure_player(self, player_id: str) -> PlayerState:
        if player_id not in self.players:
            raise ValueError("Player not in lobby")
        return self.players[player_id]

    def start_game(self, requesting_player_id: str) -> Game:
        if requesting_player_id != self.host_id:
            raise ValueError("Only host can start the game")
        if len(self.players) == 0:
            raise ValueError("No players in lobby")
        if self.game and self.game.status in {"playing", "dealer"}:
            raise ValueError("Round already in progress")
        self.game = Game(
            lobby_code=self.code,
            player_order=list(self.player_order),
            players=self.players,
        )
        self.game.start()
        return self.game

    def to_public_dict(self) -> dict:
        base = {
            "lobby_code": self.code,
            "host_id": self.host_id,
            "players": [
                {
                    "player_id": player.player_id,
                    "username": player.username,
                }
                for player in self.players.values()
            ],
        }
        if self.game:
            base["game"] = self.game.to_public_dict()
        else:
            base["game"] = None
        return base


class LobbyManager:
    def __init__(self) -> None:
        self.lobbies: Dict[str, Lobby] = {}

    def _generate_code(self) -> str:
        for _ in range(10):
            code = "".join(random.choices(string.ascii_uppercase + string.digits, k=5))
            if code not in self.lobbies:
                return code
        raise RuntimeError("Unable to generate lobby code")

    def create_lobby(self, username: str) -> Tuple[Lobby, PlayerState]:
        code = self._generate_code()
        host = new_player(username)
        lobby = Lobby(code=code, host=host)
        self.lobbies[code] = lobby
        return lobby, host

    def get_lobby(self, code: str) -> Lobby:
        if code not in self.lobbies:
            raise ValueError("Lobby not found")
        return self.lobbies[code]

    def join_lobby(self, code: str, username: str) -> PlayerState:
        lobby = self.get_lobby(code)
        player = new_player(username)
        return lobby.add_player(player)

    def start_game(self, code: str, player_id: str) -> Game:
        lobby = self.get_lobby(code)
        lobby.ensure_player(player_id)
        return lobby.start_game(requesting_player_id=player_id)

    def hit(self, code: str, player_id: str) -> Game:
        lobby = self.get_lobby(code)
        if not lobby.game:
            raise ValueError("Game not started")
        lobby.game.hit(player_id)
        return lobby.game

    def stand(self, code: str, player_id: str) -> Game:
        lobby = self.get_lobby(code)
        if not lobby.game:
            raise ValueError("Game not started")
        lobby.game.stand(player_id)
        return lobby.game

    def reconnect_allowed(self, code: str, player_id: str) -> bool:
        try:
            lobby = self.get_lobby(code)
            lobby.ensure_player(player_id)
            return True
        except ValueError:
            return False


lobby_manager = LobbyManager()
