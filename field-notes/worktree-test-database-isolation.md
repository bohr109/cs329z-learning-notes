# Worktrees isolated the code, but not the test database

**Contributor:** [@minanyang](https://github.com/minanyang)

**Source type:** Personal experience.

**Evidence basis:** A cross-workspace database interference incident on 2026-09-10, and implementation and verification records dated 2026-09-11. Project, task, and database names are anonymized; the original records are private. The diagrams are explanatory schematics. No controlled comparison of reliability or performance before and after the change was run.

**Course connections:** [Lecture 8: Worktree isolation](../lectures/08-multi-agent-systems.md#worktree-isolation-separate-editing-then-integrate), [PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=63); [Workspace isolation and integration](../concepts/workspace-isolation-and-integration.md).

## Case and context

I use coding agents to develop an application spread across several repositories. Each task gets its own Git worktrees. An agent changes code and runs tests there, then another agent reviews the work.

The working files were separate, but integration tests depended on a local SQL Server instance in Docker. When creating a worktree, the setup tool copied environment files from the main checkout. Each worktree had its own copy, but the database names in those copies were identical.

Different tasks therefore had different code directories while their tests still read and wrote the same databases.

On 2026-09-10, task A's session rebuilt the shared database, applying schema and seed data again. Task B was finishing verification when its recorded test baseline stopped holding: the failure count changed from 3 to 18, and the integration-test account was gone.

Task B's working files had not been overwritten, but another session had changed the environment it was verifying against.

## Approach and evidence

### Check where the tests actually connect

The investigation found that worktree setup copied configuration without allocating databases to the task:

```text
Worktree A ──┐
             ├── Shared local databases
Worktree B ──┘
```

That mechanism matched the incident: after task A rebuilt the database, the fixtures and account that task B depended on had changed. The failure counts above are observations in the incident record, not results of an experiment that held other conditions constant.

### Allocate databases by task

After the change, the SQL Server instance was still shared, but each task received its own database pair:

```text
Task A's repository worktrees -- Task A's database pair
Task B's repository worktrees -- Task B's database pair
```

The unit was a task, rather than an individual repository worktree. One task could change both the API and schema repositories; those worktrees needed to connect to the same databases to test their behavior together.

The setup tool changed the database names to include the task identifier. A build command prepared the environment from a baseline, seeds, fixtures, and migration files on the branch.

It recorded the database names in a manifest under the task's directory, so cleanup knew which resources belonged to that task.

### Keep cleanup within the same boundary

Allocating separate databases added a cleanup responsibility. If task A's cleanup could delete task B's databases, the separation would still fail.

The cleanup command therefore executed through the designated local Docker container, restricted targets to task-specific database names, and checked that the manifest's task matched the database suffixes. Without a manifest, it did not guess what to delete.

### What was actually verified

The implementation record includes complete build, rerun, and cleanup cycles: creating the task's two databases, checking migration status, rerunning the build, and deleting the designated resources after a dry run.

For the recorded Node `test:local` suite run, the main checkout's environment configuration was temporarily changed to select the task's databases and restored afterward. The result was **780 passed, 2 failed**; the two failures were recorded as existing baseline failures. This shows that the suite ran against the task-specific databases with those results. It does not show that all test problems were resolved, or constitute a controlled test of two worktrees rebuilding and testing concurrently.

## Lessons and trade-offs

**Separate configuration files do not establish separate environments.** Each worktree had its own `.env`. The interference boundary depended on the resource those files selected.

**The isolation unit needs to match the collaboration unit.** The implementation assigned a database pair to each task, with related repository worktrees configured to use that pair. It did not make arbitrary concurrent test runs within that task safe; those runs still shared database state.

**A test baseline needs an identifiable environment.** A record of how many tests currently fail is difficult to use for judging a code change if another session can rebuild the database during verification.

The costs were additional provisioning and cleanup, plus more things to keep aligned: code revision, migration files, database names, and the manifest. Separate databases did not separate the SQL Server instance's computing resources.

## Course connections

[Lecture 8, PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=63) addresses agents editing the same working directory: give each agent a separate checkout and branch, then merge contributions, resolve conflicts, and test the combined result.

This case retained that arrangement but encountered mutable state outside the working files. The agents did not overwrite each other's code, yet they could change each other's verification environment through the shared database.

My practical extension is to list not only which files each agent may change, but also which test resources it may rebuild, write to, and clean up.

This is not a database-isolation prescription from the course. The lecture supplies the workspace-separation and integration framework; the database allocation comes from this implementation.

## Limits and open questions

This is an incident and implementation record from one system. There was no controlled experiment measuring how much the change reduced failures or affected development throughput.

A database pair per task gives correctly configured tasks separate database state. The verification described here did not test whether an agent could deliberately select another task's database, so it does not establish an access-control boundary. The arrangement also leaves test pollution within a task, resource contention on the shared instance, and E2E isolation against a deployed environment unresolved.

Rebuilding also depends on the baseline's provenance. Even if the builder replays only migration files on the branch, a baseline that already contains another task's changes can produce a successful build without establishing the intended schema boundary.

When code is rebased, schemas advance, or one task needs concurrent test runs, how should this boundary be updated or subdivided?
