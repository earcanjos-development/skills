# Multi-agent (opt-in)

Skills that coordinate several agents or model families. Not in the plugin:
they need the agents-compatibility kit in the project (ADR 0004).

## Model-invoked

- **[adversarial-review-runner](./adversarial-review-runner/SKILL.md)**: Run the reviewer of an `idd-adversarial-authoring` round in another model family through the kit's protected runner; a failed, stale or invalid run is no review.
