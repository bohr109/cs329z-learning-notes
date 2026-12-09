# Queue the risky step: a small model of one guard rule

This is the runnable illustration for the field note [Queue the risky step, not the run](../../field-notes/queue-the-risky-step-not-the-run.md). It models one rule of a plugin that the contributor wrote for a coding agent. The rule decides which step runs, which step asks the person, and which step waits in a queue. It is a simplified model for this wiki, not the code of the plugin.

## What it does

Two settings decide what happens to each command. The code uses the names in the code font:

- Who answers (`answer`): `me` (the person answers the questions of the agent) or `llm` (the agent decides alone while the person is away).
- Remote steps (`remote_update`): `allow` (risky steps run, and the plugin logs them) or `guarded` (steps that other people see wait for the person).

A command is "visible" when other people can see its result: a `git push`, or a `gh pr` or `gh issue` write. If the model cannot read a command, it counts the command as visible. So when in doubt, the rule holds the step. The real guard also covers ticket writes, image pushes, and deploys. This model leaves them out.

`run_task` runs one task of six steps with `answer: llm` and `remote_update: guarded`, in two ways:

- `wait`: the first visible step stops the run, as a permission prompt does.
- `queue`: a visible step goes into a queue, and the run goes on.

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

One overnight task with answer=llm, remote_update=guarded:
  wait : 2 of 6 steps done, queued for the person: []
  queue: 4 of 6 steps done, queued for the person: ['git push origin feat/retry', 'gh pr create --fill']

With 'queue', the person returns to one question: Ship the queued steps? (Ship or Wait)
```

## Limits

The six steps are made up for the demo. The counts show what the rule does to one sequence, not how often a real task meets a visible step. The model does not save the queue to disk, does not run the commands, and does not show the person's answer.
