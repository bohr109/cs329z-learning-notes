"""Draw the two pictures used by the illustration page.

The words come from react_trace.run. Regenerated PNGs can differ by platform, so review image changes by looking at them. The tests do not compare pixels.
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

import react_trace as rt

_FONTS = Path(__file__).resolve().parent / "fonts"
SANS = str(_FONTS / "DejaVuSans.ttf")
SANS_BOLD = str(_FONTS / "DejaVuSans-Bold.ttf")

BG = (246, 244, 239)
INK = (28, 25, 23)
MUTED = (87, 83, 78)
CARD = (255, 252, 247)
LINE = (214, 208, 198)
BELIEF = (122, 74, 18)
EVIDENCE = (20, 92, 62)
SEARCH = (24, 64, 112)

OUT_DIR = Path(__file__).resolve().parent / "images"


def _font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def _wrap(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    current = ""
    for word in text.split():
        trial = word if not current else f"{current} {word}"
        if draw.textlength(trial, font=font) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def _card(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int]) -> None:
    draw.rounded_rectangle(box, radius=18, fill=CARD, outline=LINE, width=2)


def _center(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, box: tuple[int, int, int, int], fill: tuple[int, int, int], y: int) -> None:
    left, _, right, _ = box
    length = draw.textlength(text, font=font)
    draw.text(((left + right - length) / 2, y), text, font=font, fill=fill)


def _paragraph(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, x: int, y: int, width: int, fill: tuple[int, int, int], gap: int = 8) -> int:
    for line in _wrap(draw, text, font, width):
        draw.text((x, y), line, font=font, fill=fill)
        y += font.size + gap
    return y


def _new_word(trace: rt.Trace) -> str:
    question = set(rt.tokens(rt.QUESTION))
    observed = set(rt.tokens(trace.steps[0].observation))
    followup = set(rt.tokens(trace.steps[1].query))
    novel = sorted((observed - question) & followup)
    if not novel:
        raise RuntimeError("the second query did not reuse a new word")
    return novel[-1]


def two_hop() -> Image.Image:
    trace = rt.run("two_hop", "grounded")
    prior = rt.run("two_hop", "reason_only")
    introduced = _new_word(trace)
    image = Image.new("RGB", (1280, 760), BG)
    draw = ImageDraw.Draw(image)
    title = _font(SANS_BOLD, 36)
    body = _font(SANS, 22)
    small = _font(SANS, 18)
    label = _font(SANS_BOLD, 20)
    answer = _font(SANS_BOLD, 54)

    draw.text((56, 40), "A search result can change the next query", font=title, fill=INK)
    _paragraph(
        draw,
        "Scripted illustration, no LLM call. The picture uses the words the program prints.",
        small,
        56,
        96,
        1100,
        MUTED,
    )

    cards = [(48, 170, 400, 680), (464, 170, 816, 680), (880, 170, 1232, 680)]
    headers = ("1. No search", "2. First search", "3. Second search")
    for box, header in zip(cards, headers):
        _card(draw, box)
        _center(draw, header, label, box, SEARCH, box[1] + 28)

    _center(draw, prior.answer, answer, cards[0], BELIEF, 390)
    _center(draw, "from the initial belief", small, cards[0], MUTED, 470)

    first = trace.steps[0].observation
    y = _paragraph(draw, first, body, cards[1][0] + 28, 250, 320, INK, gap=10)
    _center(draw, f"new word: {introduced}", label, cards[1], SEARCH, y + 36)

    _center(draw, trace.steps[1].query, label, cards[2], SEARCH, 250)
    y = _paragraph(draw, trace.steps[1].observation, body, cards[2][0] + 28, 310, 300, INK, gap=10)
    _center(draw, trace.answer, answer, cards[2], EVIDENCE, y + 28)

    arrow = _font(SANS_BOLD, 32)
    draw.text((412, 400), "→", font=arrow, fill=MUTED)
    draw.text((828, 400), "→", font=arrow, fill=MUTED)
    return image


def trap() -> Image.Image:
    greedy = rt.run("trap", "greedy")
    grounded = rt.run("trap", "grounded")
    image = Image.new("RGB", (1280, 640), BG)
    draw = ImageDraw.Draw(image)
    title = _font(SANS_BOLD, 36)
    body = _font(SANS, 26)
    small = _font(SANS, 20)
    label = _font(SANS_BOLD, 22)
    answer = _font(SANS_BOLD, 42)

    draw.text((56, 40), "The same sentence can stop in two ways", font=title, fill=INK)
    draw.text((56, 86), "Scripted illustration, no LLM call.", font=small, fill=MUTED)
    quote = (48, 130, 1232, 250)
    _card(draw, quote)
    sentence = greedy.steps[0].observation
    lines = _wrap(draw, sentence, body, 1100)
    y = 148
    for line in lines:
        length = draw.textlength(line, font=body)
        draw.text(((1280 - length) / 2, y), line, font=body, fill=INK)
        y += body.size + 8

    left = (48, 290, 616, 580)
    right = (664, 290, 1232, 580)
    _card(draw, left)
    _card(draw, right)
    _center(draw, "Stops at the first fact", label, left, BELIEF, 322)
    _center(draw, greedy.answer, answer, left, BELIEF, 400)
    _center(draw, "The sentence never names the green button,", small, left, MUTED, 470)
    _center(draw, "but it still looks like an answer.", small, left, MUTED, 500)

    _center(draw, "Waits until the green button is named", label, right, EVIDENCE, 322)
    _center(draw, grounded.answer, answer, right, EVIDENCE, 390)
    _center(draw, "This sentence does not say what the", small, right, MUTED, 470)
    _center(draw, "green button sends, so it does not answer.", small, right, MUTED, 500)
    return image


def build_images() -> dict[str, Image.Image]:
    return {
        "two-hop.png": two_hop(),
        "trap.png": trap(),
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, image in build_images().items():
        image.save(OUT_DIR / name, format="PNG")


if __name__ == "__main__":
    main()
