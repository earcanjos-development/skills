# Python

## Package with a static version (most cases)

`pyproject.toml`:

```toml
[project]
name = "my-tool"
version = "0.4.0"
```

Use `release-type: python`. It updates `pyproject.toml`, `setup.py`,
`setup.cfg` and `<package>/__init__.py` or `version.py` (`__version__ = "..."`)
when they exist. Read the version at runtime from the installed metadata
instead of keeping a second copy:

```python
from importlib.metadata import version
__version__ = version("my-tool")
```

## Version from the git tag (hatch-vcs, setuptools-scm)

There is no version in any file, so use `release-type: simple` with a
`version.txt` the build ignores, or skip Release Please and let the tag be the
version: python-semantic-release, or `cz bump`.

## App or script repo (not published)

Keep the version in `pyproject.toml` (`release-type: python`) or in
`version.txt` (`simple`). Any other line that carries it goes in `extra-files`:

```json
"extra-files": [
  { "type": "toml", "path": "pyproject.toml", "jsonpath": "$.tool.my_tool.version" },
  "src/my_tool/constants.py"
]
```

A plain file in `extra-files` needs this comment on the version line:
`VERSION = "0.4.0"  # x-release-please-version`.

## Publish to PyPI after the release PR merges

Add a job gated on `release_created` (see `github.md`) that runs `uv build`
or `python -m build`, then `pypa/gh-action-pypi-publish` with trusted
publishing (`id-token: write`). No token in secrets.

## Without a CI bot

Commitizen covers the same convention locally:
`cz bump` writes the version, changelog and tag (configure
`[tool.commitizen] version_provider = "pep621"`), and `cz check` validates
messages in a pre-commit hook or a CI step.
