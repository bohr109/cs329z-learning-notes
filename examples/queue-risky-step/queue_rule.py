"""Queue the risky step, not the run: a small model of one coding-agent guard.

This is an illustration for the field note
field-notes/queue-the-risky-step-not-the-run.md. It is not the plugin's code.
It keeps only the rule the note is about: which step runs, which asks, and
which waits in a queue, for each value of two settings.

    python3 queue_rule.py demo      # one task, three ways to handle a risky step
    python3 queue_rule.py selftest  # assert-based checks
"""

import shlex
import sys

DEFAULT_BRANCH = "main"
GH_WRITE_VERBS = {"pr": {"create", "comment", "review", "edit", "merge", "close"},
                  "issue": {"create", "comment", "edit", "close"}}


def visible_category(command):
    """What other people would see from this command, or None for a local step.

    A command that cannot be read counts as visible, so the rule fails closed.
    """
    try:
        words = shlex.split(command)
    except ValueError:
        return "unreadable command"
    if words[:2] == ["git", "push"]:
        return "a git push"
    if len(words) >= 3 and words[0] == "gh" and words[2] in GH_WRITE_VERBS.get(words[1], ()):
        return f"a {words[1]} write"
    return None


def needs_owner_yes(command):
    """A push to the default branch or a merge: the steps that ask when the person is present."""
    words = command.split()
    return (words[:2] == ["git", "push"] and DEFAULT_BRANCH in words[2:]) or words[:3] == ["gh", "pr", "merge"]


def decide(answer, remote_update, command):
    """run, ask, or queue for one command. answer is me or llm. remote_update is allow or guarded."""
    category = visible_category(command)
    if category is None or remote_update == "allow":
        return "run"
    if answer == "llm":
        return "queue"
    return "ask" if needs_owner_yes(command) else "run"


OVERNIGHT_TASK = [
    "pytest -q",
    "git commit -m 'feat: add retry'",
    "git push origin feat/retry",
    "gh pr create --fill",
    "pytest -q tests/integration",
    "write the task report",
]


def run_task(steps, on_visible_step):
    """Run steps in order. on_visible_step is 'wait' (block on a prompt) or 'queue'.

    Returns (steps done before the person returns, steps queued for the person).
    """
    done, queued = [], []
    for step in steps:
        if decide("llm", "guarded", step) == "queue":
            if on_visible_step == "wait":
                return done, queued  # the prompt holds the run, and every later step waits with it
            queued.append(step)
            continue
        done.append(step)
    return done, queued


def demo():
    print("Settings table for three commands:")
    commands = ["pytest -q", "git push origin feat/retry", "git push origin main"]
    for answer in ("me", "llm"):
        for remote_update in ("allow", "guarded"):
            row = ", ".join(f"{c!r} -> {decide(answer, remote_update, c)}" for c in commands)
            print(f"  answer={answer:<3} remote_update={remote_update:<7} {row}")
    print("\nOne overnight task with answer=llm, remote_update=guarded:")
    for policy in ("wait", "queue"):
        done, queued = run_task(OVERNIGHT_TASK, policy)
        print(f"  {policy:<5}: {len(done)} of {len(OVERNIGHT_TASK)} steps done, queued for the person: {queued}")
    print("\nWith 'queue', the person returns to one question: Ship the queued steps? (Ship or Wait)")


def selftest():
    assert visible_category("pytest -q") is None
    assert visible_category("git push origin feat/x") == "a git push"
    assert visible_category("gh pr create --fill") == "a pr write"
    assert visible_category("gh pr view 12") is None
    assert visible_category("echo 'open quote") == "unreadable command"

    assert decide("llm", "guarded", "git push origin feat/x") == "queue"
    assert decide("llm", "guarded", "echo 'open quote") == "queue"
    assert decide("llm", "allow", "git push origin main") == "run"
    assert decide("me", "guarded", "git push origin main") == "ask"
    assert decide("me", "guarded", "gh pr merge 12") == "ask"
    assert decide("me", "guarded", "git push origin feat/x") == "run"

    done, queued = run_task(OVERNIGHT_TASK, "wait")
    assert len(done) == 2 and queued == []
    done, queued = run_task(OVERNIGHT_TASK, "queue")
    assert len(done) == 4 and queued == ["git push origin feat/retry", "gh pr create --fill"]
    print("selftest: all checks pass")


if __name__ == "__main__":
    commands = {"demo": demo, "selftest": selftest}
    if len(sys.argv) != 2 or sys.argv[1] not in commands:
        sys.exit("usage: python3 queue_rule.py demo|selftest")
    commands[sys.argv[1]]()
