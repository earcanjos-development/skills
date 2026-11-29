## What it does

`adversarial-review-runner` adds the agents-compatibility kit's protected runner to the upstream `adversarial-authoring` skill (intent-driven-dev/intent-driven-template, installed as `idd-adversarial-authoring`). The reviewer runs in a different model family, cannot change the repo, and is bound to the draft by sha256. Any failed, stale or invalid run counts as no review.

## When to reach for it

When a project with the kit asks for adversarial authoring, a model council or a cross-model review. Install both skills: `idd-adversarial-authoring` from its source and this one from ours.

## Common questions

**Why not edit the upstream skill?**

An update would erase the edit, and upstream keeps improving it (completion gates were added after our copy was made). This skill holds only what we add (ADR 0004).

## It's working if

- Every council-notes file names the team, the models and the job id.
- A run that exits non-zero is reported as no review, never written up as one.
