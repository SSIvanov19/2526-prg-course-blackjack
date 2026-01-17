import random
import uuid
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple

Card = Tuple[str, str]  # (rank, suit)

CARD_RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]
CARD_SUITS = ["S", "H", "D", "C"]  # Spades, Hearts, Diamonds, Clubs


def build_deck() -> List[Card]:
    """Create and shuffle a standard 52-card deck."""
    deck = [(rank, suit) for suit in CARD_SUITS for rank in CARD_RANKS]
    random.shuffle(deck)
    return deck


def score_hand(hand: List[Card]) -> int:
    """Return the best blackjack total for a hand, treating aces as 1 or 11."""
    total = 0
    aces = 0
    for rank, _ in hand:
        if rank == "A":
            total += 11
            aces += 1
        elif rank in {"K", "Q", "J"}:
            total += 10
        else:
            total += int(rank)
    while total > 21 and aces:
        total -= 10
        aces -= 1
    return total


@dataclass
class PlayerState:
    player_id: str
    username: str
    hand: List[Card] = field(default_factory=list)
    stood: bool = False
    busted: bool = False

    @property
    def total(self) -> int:
        return score_hand(self.hand)


@dataclass
class Game:
    lobby_code: str
    player_order: List[str]
    players: Dict[str, PlayerState]
    deck: List[Card] = field(default_factory=list)
    dealer_hand: List[Card] = field(default_factory=list)
    status: str = "waiting"  # waiting | playing | dealer | finished
    current_player_idx: int = 0
    results: Dict[str, str] = field(default_factory=dict)  # player_id -> win/lose/push/bust
    dealer_hidden: bool = True

    def start(self) -> None:
        self.deck = build_deck()
        self.dealer_hand = []
        self.status = "playing"
        self.current_player_idx = 0
        self.results = {}
        self.dealer_hidden = True
        for player_id in self.player_order:
            player = self.players[player_id]
            player.hand = [self._deal_card(), self._deal_card()]
            player.stood = False
            player.busted = False
        self.dealer_hand = [self._deal_card(), self._deal_card()]
        self._maybe_advance_from_natural_busts()

    def _deal_card(self) -> Card:
        if not self.deck:
            self.deck = build_deck()
        return self.deck.pop()

    def _maybe_advance_from_natural_busts(self) -> None:
        # Advance if the first player already busted (can happen with custom decks), unlikely here.
        while self._current_player() and self._current_player().busted:
            self._advance_turn()

    def _current_player(self) -> Optional[PlayerState]:
        if self.status != "playing":
            return None
        if not self.player_order:
            return None
        if self.current_player_idx >= len(self.player_order):
            return None
        return self.players[self.player_order[self.current_player_idx]]

    def hit(self, player_id: str) -> None:
        if self.status != "playing":
            raise ValueError("Game not in player turn phase")
        if not self.player_order or player_id != self.player_order[self.current_player_idx]:
            raise ValueError("Not your turn")
        player = self.players[player_id]
        player.hand.append(self._deal_card())
        player.busted = player.total > 21
        if player.busted:
            self.results[player_id] = "bust"
            self._advance_turn()

    def stand(self, player_id: str) -> None:
        if self.status != "playing":
            raise ValueError("Game not in player turn phase")
        if not self.player_order or player_id != self.player_order[self.current_player_idx]:
            raise ValueError("Not your turn")
        player = self.players[player_id]
        player.stood = True
        self._advance_turn()

    def _advance_turn(self) -> None:
        self.current_player_idx += 1
        # Skip any players that are already done
        while self.current_player_idx < len(self.player_order):
            candidate = self.players[self.player_order[self.current_player_idx]]
            if candidate.busted or candidate.stood:
                self.current_player_idx += 1
                continue
            break
        if self.current_player_idx >= len(self.player_order):
            self._begin_dealer_turn()

    def _begin_dealer_turn(self) -> None:
        self.status = "dealer"
        self.dealer_hidden = False
        self._play_dealer()
        self._finalize_results()

    def _play_dealer(self) -> None:
        while score_hand(self.dealer_hand) < 17:
            self.dealer_hand.append(self._deal_card())
        self.status = "finished"

    def _finalize_results(self) -> None:
        dealer_total = score_hand(self.dealer_hand)
        dealer_bust = dealer_total > 21
        for player_id, player in self.players.items():
            if player.busted:
                self.results[player_id] = "lose"
                continue
            if dealer_bust:
                self.results[player_id] = "win"
                continue
            if player.total > dealer_total:
                self.results[player_id] = "win"
            elif player.total < dealer_total:
                self.results[player_id] = "lose"
            else:
                self.results[player_id] = "push"

    def current_player_id(self) -> Optional[str]:
        if self.status != "playing":
            return None
        if not self.player_order:
            return None
        if self.current_player_idx >= len(self.player_order):
            return None
        return self.player_order[self.current_player_idx]

    def to_public_dict(self) -> dict:
        return {
            "lobby_code": self.lobby_code,
            "status": self.status,
            "current_player_id": self.current_player_id(),
            "dealer": {
                "hand": self._public_dealer_hand(),
                "total": score_hand(self.dealer_hand) if not self.dealer_hidden else None,
                "hidden": self.dealer_hidden,
            },
            "players": [
                {
                    "player_id": self.players[player_id].player_id,
                    "username": self.players[player_id].username,
                    "hand": self._render_hand(self.players[player_id].hand),
                    "total": self.players[player_id].total,
                    "stood": self.players[player_id].stood,
                    "busted": self.players[player_id].busted,
                    "result": self.results.get(player_id),
                }
                for player_id in self.player_order
            ],
        }

    @staticmethod
    def _render_hand(hand: List[Card]) -> List[str]:
        return [f"{rank}{suit}" for rank, suit in hand]

    def _public_dealer_hand(self) -> List[str]:
        if not self.dealer_hand:
            return []
        if self.dealer_hidden:
            rank, suit = self.dealer_hand[0]
            return [f"{rank}{suit}", "??"]
        return self._render_hand(self.dealer_hand)


def new_player(username: str) -> PlayerState:
    return PlayerState(player_id=str(uuid.uuid4()), username=username)
