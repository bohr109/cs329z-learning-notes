"""Queue the risky step, not the run: a small model of one coding-agent guard.

This is an illustration for the field note
field-notes/queue-the-risky-step-not-the-run.md. It is not the plugin's code.
It keeps only the rule the note is about: which step runs, which asks, and
which waits in a queue, for each value of two settings.

    python3 queue_rule.py demo      # the settings table and the two runs
    python3 queue_rule.py selftest  # assert-based checks
"""

import argparse
import os
import shlex

DEFAULT_BRANCH = "main"
ANSWERS = ("me", "llm")
REMOTE_UPDATES = ("allow", "guarded")
POLICIES = ("wait", "queue")
# A gh command counts as a write unless it is listed here as a read, so a new gh command fails closed.
GH_READ_VERBS = {"pr": {"list", "status", "view", "diff", "checks", "checkout"},
                 "issue": {"list", "status", "view"}}
# With answer: me, only these gh writes run. Every other gh write asks first, so a new gh verb fails closed.
GH_RUN_WHEN_PRESENT = {"pr": {"create", "comment", "edit", "review"}, "issue": {"create", "comment", "edit"}}
SAFE_PUSH_FLAGS = {"-u", "--set-upstream"}
CONTROL_TOKENS = {"&&", "||", ";", "|", "&"}
REDIRECTS = {">", ">>", "<", ">&", "<&", "&>", ">|"}
OPERATOR_CHARS = set("();<>|&")
STRING_LAUNCHERS = {"bash", "sh", "zsh", "eval"}  # they run a command string that the model does not read
# shortcut: a prefix that is not listed here hides the command after it; add it here when a real case needs it.
PREFIXES = {"sudo", "env", "xargs", "nice", "time", "command", "nohup"}
PREFIX_OPTIONS_WITH_VALUE = {"-u", "-g", "-C", "-n"}
# A git subcommand that is not listed here counts as visible, so a new way to reach a remote fails closed.
GIT_LOCAL_SUBCOMMANDS = {"add", "commit", "status", "diff", "log", "show", "branch", "checkout", "switch",
                         "restore", "reset", "stash", "fetch", "pull", "merge", "rebase", "tag", "init", "clone",
                         "rev-parse", "blame", "grep", "ls-files", "mv", "rm", "cherry-pick", "revert"}
GIT_OPTIONS_WITH_VALUE = {"-C", "-c", "--config-env", "--git-dir", "--work-tree", "--namespace", "--attr-source"}
GH_OPTIONS_WITH_VALUE = {"-R", "--repo"}
UNREADABLE = ("unreadable command", True)


def after_options(words, options_with_value):
    """The words from the first word after words[0] that is not an option."""
    index = 1
    while index < len(words) and words[index].startswith("-"):
        index += 2 if words[index] in options_with_value else 1
    return words[index:]


def classify_tool(words):
    """(what other people see, or None; True if it asks) for words that start at a git or gh word."""
    if os.path.basename(words[0]).lower() == "git":
        if any(option == "-c" and value.startswith("alias.") for option, value in zip(words, words[1:])):
            return UNREADABLE  # an inline alias can rename push
        rest = after_options(words, GIT_OPTIONS_WITH_VALUE)
        if not rest or rest[0] in GIT_LOCAL_SUBCOMMANDS:
            return None, False
        if rest[0] != "push":
            return f"a git {rest[0]}", True
        flags = {word for word in rest[1:] if word.startswith("-")}
        branches = [word for word in rest[1:] if not word.startswith("-")][1:]  # [0] is the remote
        # Only a plain push of named branches other than main runs without the ask. Every other form asks.
        plain_push = bool(branches) and flags <= SAFE_PUSH_FLAGS and all(
            branch not in (DEFAULT_BRANCH, "HEAD", "@") and not set(branch) & set("+:")
            and not branch.startswith(("refs/", "heads/"))
            for branch in branches)
        return "a git push", not plain_push
    rest = after_options(words, GH_OPTIONS_WITH_VALUE)
    if not rest:
        return None, False
    group = rest[0]
    verb_words = after_options(rest, GH_OPTIONS_WITH_VALUE)
    verb = verb_words[0] if verb_words else ""
    if verb in GH_READ_VERBS.get(group, ()):
        return None, False
    return f"a {group} write", verb not in GH_RUN_WHEN_PRESENT.get(group, ())


def classify(words):
    """(what other people see, or None; True if it asks) for one command."""
    # Skip VAR=value words and prefixes such as sudo or env, with their options, to find the program.
    index = 0
    while index < len(words):
        name = os.path.basename(words[index]).lower()  # macOS finds GIT as git
        if "=" in words[index] and not words[index].startswith("-"):
            index += 1
        elif name in PREFIXES:
            index += 1
            while index < len(words) and words[index].startswith("-"):
                index += 2 if words[index] in PREFIX_OPTIONS_WITH_VALUE else 1
        else:
            break
    program = os.path.basename(words[index]).lower() if index < len(words) else ""
    if program in STRING_LAUNCHERS:
        return UNREADABLE
    if program in ("git", "gh"):
        return classify_tool(words[index:])
    return None, False


def inspect(command):
    """(what other people see, or None; True if it asks) for a shell line. A line the model cannot read is visible."""
    if "\n" in command or "`" in command:
        return UNREADABLE
    lexer = shlex.shlex(command, posix=True, punctuation_chars=True)
    lexer.whitespace_split = True
    lexer.commenters = ""  # the shell runs the words after a # inside a word, such as fix#12
    try:
        tokens = list(lexer)
    except ValueError:
        return UNREADABLE
    category, asks, words = None, False, []
    for token in tokens + [";"]:  # the extra ";" ends the last command
        if token in CONTROL_TOKENS:
            part_category, part_asks = classify(words)
            category = category or part_category
            asks = asks or part_asks
            words = []
        elif token and set(token) <= OPERATOR_CHARS and token not in REDIRECTS:
            return UNREADABLE  # a subshell or a process substitution, such as ( ) or <( )
        elif "$" in token:
            return UNREADABLE  # a variable can hold any command, such as G=git; $G push
        else:
            words.append(token)
    return category, asks


def decide(answer, remote_update, command):
    """run, ask, or queue for one command."""
    if answer not in ANSWERS or remote_update not in REMOTE_UPDATES:
        raise ValueError(f"unknown setting: answer={answer!r}, remote_update={remote_update!r}")
    category, asks = inspect(command)
    if category is None or remote_update == "allow":
        return "run"
    if answer == "llm":
        return "queue"
    return "ask" if asks else "run"


# Each step names the earlier step it needs, or None.
SAMPLE_TASK = [
    ("pytest -q", None),
    ("git commit -m 'feat: add retry'", None),
    ("git push origin feat/retry", None),
    ("gh pr create --fill", "git push origin feat/retry"),
    ("gh pr checks", "gh pr create --fill"),  # a read, but it needs the queued pull request
    ("pytest -q tests/integration", None),
    ("write the task report", None),
]


def run_task(steps, on_visible_step):
    """Run (step, needs) pairs in order. on_visible_step is 'wait' (block on a prompt) or 'queue'.

    Returns (steps done before the person returns, steps queued for the person).
    """
    if on_visible_step not in POLICIES:
        raise ValueError(f"unknown policy: {on_visible_step!r}")
    done, queued = [], []
    for step, needs in steps:
        if needs in queued:
            queued.append(step)  # it waits with the step it needs
        elif decide("llm", "guarded", step) != "queue":
            done.append(step)
        elif on_visible_step == "wait":
            return done, queued  # the prompt holds the run, and every later step waits with it
        else:
            queued.append(step)
    return done, queued


def demo():
    print("Settings table for three commands:")
    commands = ["pytest -q", "git push origin feat/retry", "git push origin main"]
    for answer in ANSWERS:
        for remote_update in REMOTE_UPDATES:
            row = ", ".join(f"{command!r} -> {decide(answer, remote_update, command)}" for command in commands)
            print(f"  answer={answer:<3} remote_update={remote_update:<7} {row}")
    print("\nOne task with answer=llm, remote_update=guarded:")
    for policy in POLICIES:
        done, queued = run_task(SAMPLE_TASK, policy)
        print(f"  {policy:<5}: {len(done)} of {len(SAMPLE_TASK)} steps done, queued for the person: {queued}")
    print("\nWith 'queue', the person returns to one question: Ship the queued steps? (Ship or Wait)")


def selftest():
    assert inspect("pytest -q") == (None, False)
    assert inspect("git push origin feat/x") == ("a git push", False)
    assert inspect("gh pr create --fill") == ("a pr write", False)
    assert inspect("gh pr view 12") == (None, False)
    assert inspect("echo 'open quote") == UNREADABLE

    hidden_pushes = ["git add -A && git commit -m 'a; b' && git push origin feat/x", "cd repo && git push",
                     "pytest -q; git push", "pytest -q\ngit push", "git -C repo push", "git --no-pager push",
                     "GIT_TRACE=1 git push", "/usr/bin/git push", "bash -c 'git push'", "echo $(git push)",
                     "sudo git push", "nice git push", "env -u X git push", "cat <(git push)", "(git push)",
                     "git --git-dir .git push", "gh repo delete owner/repo --yes", "G=git; $G push",
                     "git${IFS}push", "git -c alias.p=push p origin feat/x", "git --config-env x=Y push",
                     "sudo -u git git push", "git commit -m fix#12 && git push origin main", "GIT push",
                     "GH pr merge 12", "git --attr-source HEAD push origin main", "git send-pack ../r.git main",
                     "git subtree push --prefix=dist origin main",
                     "gh -R owner/repo pr merge 12", "gh pr -R owner/repo comment 1", "gh issue delete 12 --yes",
                     "gh pr ready 12", "gh pr update-branch 12"]
    for command in hidden_pushes:
        assert decide("llm", "guarded", command) == "queue", command
    assert decide("llm", "guarded", "git commit -m 'git push'") == "run"
    assert decide("llm", "allow", "git push origin main") == "run"

    asks_when_present = ["git push origin main", "git push origin HEAD:main", "git push origin +main",
                         "git push origin :main", "git push origin refs/heads/main", "git push origin 'main'",
                         "git push --force origin feat/x", "git push origin --delete feat/x",
                         "git push origin +feat/x", "git push origin :feat/x", "git push -fu origin feat/x",
                         "git push", "git push origin HEAD", "git push --all origin", "git push origin @",
                         "git push origin heads/main",
                         "gh pr merge 12", "gh pr close 12 --delete-branch", "gh pr close 12 -d",
                         "gh issue delete 12", "gh repo delete owner/repo --yes", "gh release delete v1 --yes",
                         "echo 'open quote"]
    for command in asks_when_present:
        assert decide("me", "guarded", command) == "ask", command
    assert decide("me", "guarded", "git push origin feat/x") == "run"
    assert decide("me", "guarded", "git push -u origin feat/x") == "run"
    assert decide("llm", "guarded", "git commit -m ''") == "run"
    for local_step in ["pytest -k eval", "make eval", "grep -rn gh .", "grep git README.md", "which bash"]:
        assert decide("llm", "guarded", local_step) == "run", local_step
    assert decide("llm", "guarded", 'echo ""') == "run"
    assert decide("me", "guarded", "gh pr create --fill") == "run"
    assert decide("me", "guarded", "gh pr create -d --fill") == "run"

    for answer, remote_update in [("away", "guarded"), ("LLM", "guarded"), ("llm", "hold")]:
        try:
            decide(answer, remote_update, "git push")
            raise AssertionError(f"accepted answer={answer!r}, remote_update={remote_update!r}")
        except ValueError:
            pass

    done, queued = run_task(SAMPLE_TASK, "wait")
    assert len(done) == 2 and queued == []
    done, queued = run_task(SAMPLE_TASK, "queue")
    assert len(done) == 4 and queued == ["git push origin feat/retry", "gh pr create --fill", "gh pr checks"]
    print("selftest: all checks pass")


if __name__ == "__main__":
    subcommands = {"demo": demo, "selftest": selftest}
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("subcommand", choices=subcommands)
    subcommands[parser.parse_args().subcommand]()
