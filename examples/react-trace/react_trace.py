"""Scripted illustration of one fictional ReAct comparison.

The decision rules are ordinary code. Nothing in this module calls a language model.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

QUESTION = "What does the green button on the Northwind desk remote do?"
PRIOR = "volume"
ABSTAIN = "insufficient evidence"
NO_MATCH = "no matching passage"

_STOPWORDS = {
    "a",
    "an",
    "do",
    "does",
    "for",
    "is",
    "of",
    "on",
    "the",
    "to",
    "was",
    "what",
    "with",
}
_GROUNDED_ANSWER = re.compile(r"green button sends ([A-Za-z0-9]+)", re.IGNORECASE)
_GREEDY_ANSWER = re.compile(r"(?:sends|adjusts|means) ([A-Za-z0-9]+)", re.IGNORECASE)
_REDIRECT = re.compile(r"originally made for the ([^.]+)\.", re.IGNORECASE)


@dataclass(frozen=True)
class Passage:
    id: str
    text: str


@dataclass(frozen=True)
class Step:
    query: str
    observation: str


@dataclass(frozen=True)
class Trace:
    scenario: str
    mode: str
    passages: tuple[str, ...]
    steps: tuple[Step, ...]
    answer: str
    stop: str


SCENARIOS: dict[str, tuple[Passage, ...]] = {
    "two_hop": (
        Passage(
            "origin",
            "The Northwind desk remote was originally made for the Northwind keyboard.",
        ),
        Passage(
            "button",
            "On the Northwind keyboard, the green button sends F14.",
        ),
    ),
    "direct": (
        Passage(
            "direct",
            "On the Northwind desk remote, the green button sends F14.",
        ),
    ),
    "missing": (
        Passage(
            "pouch",
            "The Northwind desk remote ships with a cloth pouch.",
        ),
    ),
    "trap": (
        Passage(
            "trap",
            "The Northwind desk remote adjusts brightness.",
        ),
    ),
    "redirect_removed": (
        Passage(
            "button",
            "On the Northwind keyboard, the green button sends F14.",
        ),
    ),
}


def tokens(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def content_tokens(text: str) -> list[str]:
    return [token for token in tokens(text) if token not in _STOPWORDS]


def _focus(query: str) -> str:
    words = content_tokens(query)
    if not words:
        raise ValueError(f"query has no content words: {query!r}")
    return words[-1]


def _search(query: str, passages: tuple[Passage, ...], seen: set[str]) -> Passage | None:
    """Return the unread passage that contains the query's focus word."""
    focus = _focus(query)
    query_words = set(content_tokens(query))
    ranked: list[tuple[int, str, Passage]] = []
    for passage in passages:
        if passage.id in seen:
            continue
        passage_words = content_tokens(passage.text)
        if focus not in passage_words:
            continue
        score = len(query_words & set(passage_words))
        ranked.append((score, passage.id, passage))
    if not ranked:
        return None
    ranked.sort(key=lambda item: (-item[0], item[1]))
    return ranked[0][2]


def _extract(text: str, mode: str) -> str | None:
    pattern = _GROUNDED_ANSWER if mode == "grounded" else _GREEDY_ANSWER
    match = pattern.search(text)
    if match is None:
        return None
    return match.group(1)


def _redirect(text: str) -> str | None:
    match = _REDIRECT.search(text)
    if match is None:
        return None
    return match.group(1).strip()


def run(scenario: str, mode: str, max_steps: int = 2) -> Trace:
    if scenario not in SCENARIOS:
        raise KeyError(scenario)
    if mode not in {"reason_only", "greedy", "grounded"}:
        raise ValueError(mode)
    passages = SCENARIOS[scenario]
    passage_text = tuple(passage.text for passage in passages)
    if mode == "reason_only":
        return Trace(scenario, mode, passage_text, (), PRIOR, "prior")

    steps: list[Step] = []
    seen: set[str] = set()
    query = QUESTION
    for _ in range(max_steps):
        passage = _search(query, passages, seen)
        if passage is None:
            steps.append(Step(query, NO_MATCH))
            return Trace(scenario, mode, passage_text, tuple(steps), ABSTAIN, "abstained")
        seen.add(passage.id)
        steps.append(Step(query, passage.text))
        value = _extract(passage.text, mode)
        if value is not None:
            return Trace(scenario, mode, passage_text, tuple(steps), value, "answered")
        redirected = _redirect(passage.text)
        if redirected is not None:
            query = redirected
    return Trace(scenario, mode, passage_text, tuple(steps), ABSTAIN, "abstained")
