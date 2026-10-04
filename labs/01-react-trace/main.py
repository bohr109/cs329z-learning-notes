"""Print the ReAct trace exercise for manual checking."""

from react_trace import QUESTION, PRIOR, run

RUNS = (
    ("1. Answer from the initial belief", "two_hop", "reason_only"),
    ("2. Search, then follow the first result", "two_hop", "grounded"),
    ("3. The first passage already answers", "direct", "grounded"),
    ("4. No passage answers", "missing", "grounded"),
    ("5. Trap: stop on the first fact-like sentence", "trap", "greedy"),
    ("6. Trap: stop only when the sentence names the green button", "trap", "grounded"),
    ("7. The redirect passage is missing", "redirect_removed", "grounded"),
)


def format_run(title: str, scenario: str, mode: str) -> str:
    trace = run(scenario, mode)
    lines = [f"--- {title} ---", "Passages:"]
    for text in trace.passages:
        lines.append(f"  - {text}")
    if not trace.steps:
        lines.append("Searches: none")
    for number, step in enumerate(trace.steps, start=1):
        lines.append(f"Search {number}")
        lines.append(f"  query: {step.query}")
        lines.append(f"  saw: {step.observation}")
    lines.append(f"Answer: {trace.answer}")
    lines.append(f"Stop: {trace.stop}")
    return "\n".join(lines)


def main() -> None:
    print("ReAct trace exercise")
    print(f"Question: {QUESTION}")
    print(f"Initial belief: {PRIOR}")
    print("This program does not call a language model.")
    print()
    print("\n\n".join(format_run(title, scenario, mode) for title, scenario, mode in RUNS))


if __name__ == "__main__":
    main()
