# Queue the risky step: a small model of one guard rule

This is the runnable illustration for the field note [Queue the risky step, not the run](../../field-notes/queue-the-risky-step-not-the-run.md). It models one rule of a plugin that the contributor wrote for a coding agent. The rule decides which step runs, which step asks the person, and which step waits in a queue. It is a simplified model for this wiki, not the code of the plugin.

## What it does

Two settings decide what happens to each command. The code uses the names in the code font:

- Who answers (`answer`): `me` (the person answers the questions of the agent) or `llm` (the agent decides alone while the person is away).
- Remote steps (`remote_update`): `allow` (visible steps run) or `guarded` (visible steps are held). With `answer: llm`, a held step waits in a queue. With `answer: me`, two kinds of visible step run: a plain push of a named branch other than `main`, and a `gh pr` or `gh issue` create, comment, or edit (also `gh pr review`). Every other visible step asks first. That includes a push to `main`, a force push, a branch delete, a merge, and any delete.

A command is "visible" when other people can see its result: a `git push`, or a `gh` command that is not a listed read, such as `gh pr view`. The model reads each command in a chained line, such as `pytest -q && git push`. It also finds `git` or `gh` after a prefix, such as `sudo` or `GIT_TRACE=1`. If the model cannot read a command, it counts the command as visible. Examples are `bash -c '...'`, `$(...)`, `$G`, and a line with two lines in it. So when in doubt, the rule holds the step.

The model asks about more steps than the field note's table lists, because it lets only the plain forms run. The real guard also covers ticket writes, image pushes, and deploys. This model leaves them out.

`run_task` runs one task of seven steps with `answer: llm` and `remote_update: guarded`, in two ways:

- `wait`: the first visible step stops the run, as a permission prompt does.
- `queue`: a visible step goes into a queue, and the run goes on. A step that needs a queued step waits in the queue with it. In the demo, `gh pr checks` needs the pull request, so it waits although it is a read.

## Run it

Requires Python 3.9 or later and the standard library only.

```sh
python3 queue_rule.py demo      # the settings table and the two runs
python3 queue_rule.py selftest  # assert-based checks
```

## Output

```text
Settings table for three commands:
  answer=me  remote_update=allow   'pytest -q' -> run, 'git push origin feat/retry' -> run, 'git push origin main' -> run
  answer=me  remote_update=guarded 'pytest -q' -> run, 'git push origin feat/retry' -> run, 'git push origin main' -> ask
  answer=llm remote_update=allow   'pytest -q' -> run, 'git push origin feat/retry' -> run, 'git push origin main' -> run
  answer=llm remote_update=guarded 'pytest -q' -> run, 'git push origin feat/retry' -> queue, 'git push origin main' -> queue

One task with answer=llm, remote_update=guarded:
  wait : 2 of 7 steps done, queued for the person: []
  queue: 4 of 7 steps done, queued for the person: ['git push origin feat/retry', 'gh pr create --fill', 'gh pr checks']

With 'queue', the person returns to one question: Ship the queued steps? (Ship or Wait)
```

## Limits

The seven steps are made up for the demo. The counts show what the rule does to one sequence, not how often a real task meets a visible step. The model does not save the queue to disk, does not run the commands, does not log steps or decisions, and does not show the person's answer.

Other limits of the model:

- A `gh` command that is not in the read list counts as a write, for example `gh auth status`. This holds more steps than needed, but it does not let a new write through.
- The model reads only the command line. If a script or another interpreter runs `git push`, for example `./deploy.sh` or `python3 -c '...'`, the model does not see it.
- Any `$` in a word makes the line unreadable, for example `echo $HOME`. This holds more steps than needed.
- A `git` subcommand that is not in the local list counts as visible, for example `git send-pack`. This also holds more steps than needed.
- A prefix that is not in the list hides the command after it, for example `timeout 5 git push`. The list holds `sudo`, `env`, `xargs`, `nice`, `time`, `command`, and `nohup`.
- The model knows that a step needs another step only when the step says so. The real guard does not track this: there, `gh pr checks` runs although the pull request is still in the queue.
