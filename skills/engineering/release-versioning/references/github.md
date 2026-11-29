# GitHub: Release Please and a title check

## `.github/workflows/release-please.yml` (one package)

```yaml
name: Release Please
on:
  push:
    branches: [main]
permissions:
  contents: write
  pull-requests: write
jobs:
  release-please:
    runs-on: ubuntu-latest
    outputs:
      release_created: ${{ steps.rp.outputs.release_created }}
      tag_name: ${{ steps.rp.outputs.tag_name }}
    steps:
      - id: rp
        uses: googleapis/release-please-action@v5
        with:
          release-type: node        # python, go, rust, maven, simple, ...
  # publish:                        # optional: runs only when the release PR merged
  #   needs: release-please
  #   if: needs.release-please.outputs.release_created == 'true'
  #   runs-on: ubuntu-latest
  #   steps: [...]
```

## Manifest mode (several packages, or any extra settings)

The workflow takes `config-file` and `manifest-file` instead of `release-type`:

```yaml
      - uses: googleapis/release-please-action@v5
        with:
          config-file: release-please-config.json
          manifest-file: .release-please-manifest.json
```

`release-please-config.json`:

```json
{
  "$schema": "https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json",
  "bump-minor-pre-major": true,
  "packages": {
    ".": { "release-type": "python", "package-name": "my-tool" },
    "web": { "release-type": "node", "component": "web" }
  }
}
```

`.release-please-manifest.json` holds the current version per path, for
example `{ ".": "0.4.0", "web": "1.2.0" }`. Set it once to the versions in use
today, and the tool keeps it up to date from then on. With more than one
package, tags look like `<component>-v1.2.0`.

## `.github/workflows/pr-title.yml` (squash-merge repos)

```yaml
name: PR title
on:
  pull_request:
    types: [opened, edited, synchronize, reopened]
permissions:
  pull-requests: read
jobs:
  semantic-pr-title:
    runs-on: ubuntu-latest
    steps:
      - uses: amannn/action-semantic-pull-request@v6
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          types: |
            feat
            fix
            perf
            docs
            style
            refactor
            test
            build
            ci
            chore
            revert
          requireScope: false
```

In a merge-commit repo, check each commit instead, for example with
`npx commitlint --from ${{ github.event.pull_request.base.sha }} --to ${{ github.event.pull_request.head.sha }}`
and `@commitlint/config-conventional`. Outside Node, use `cz check --rev-range`.

## Repo settings

- Settings, Actions, General: "Allow GitHub Actions to create and approve pull
  requests" on. The same through the REST API:
  `PUT /repos/{owner}/{repo}/actions/permissions/workflow` with
  `default_workflow_permissions=write`, `can_approve_pull_request_reviews=true`.
- Squash-merge repos: under Settings, General, Pull Requests, allow squash only,
  with the default message set to "Pull request title".
