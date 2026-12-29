# Getting started

Keep the instructions for coding agents in `AGENTS.md` only. When a `CLAUDE.md` carries its own content, the two drift apart and agents get different instructions depending on the tool.

**Requirements:** a runner with git, such as `ubuntu-latest`.

## Add the step

```yaml
on: pull_request

jobs:
  validate-agent-instructions:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: Miragon/actions/validate-agent-instructions@99f445b339c32d451bd2412cec900fcb883c1fa7 # v2.0.0
```

The action needs no token and does not change the Node version of the job, so it can also be a step in an existing job. It checks the committed files in all folders. `CLAUDE.local.md` does not count.

## Fix findings

Move the content of the `CLAUDE.md` to an `AGENTS.md` in the same folder. The `CLAUDE.md` then holds one line:

```md
@AGENTS.md
```

## Rules

| Rule | Default level | What it checks |
|---|---|---|
| `reference-only` | `error` | The `CLAUDE.md` contains exactly `@AGENTS.md`. A symlink or another path, such as `@../AGENTS.md`, is a finding. |
| `source-exists` | `error` | An `AGENTS.md` lies next to every `CLAUDE.md`. |
| `reference-exists` | `warning` | A `CLAUDE.md` lies next to every `AGENTS.md`. |

An `error` fails the step. A `warning` only shows up as an annotation on the pull request. With `gemini` in `harnesses`, the same rules hold for `GEMINI.md`.

## Change the checks for a repository

Name the agent tools, the paths to skip and the rules that need another level, one per line. The levels are `error`, `warning` and `off`:

```yaml
- uses: Miragon/actions/validate-agent-instructions@99f445b339c32d451bd2412cec900fcb883c1fa7 # v2.0.0
  with:
    harnesses: |
      claude
      gemini
    ignore: |
      templates/**
      **/fixtures/**
    rules: |
      reference-exists: off
```

An ignored file counts as missing, so ignore the whole folder and not only its `CLAUDE.md`.

## Inputs

| Input | Default | What it does |
|---|---|---|
| `harnesses` | `'claude'` | Agent tools whose instruction file may only point to `AGENTS.md`, one per line: `claude` (`CLAUDE.md`) and `gemini` (`GEMINI.md`). Tools that read `AGENTS.md` themselves need no entry. |
| `ignore` | `''` | Globs for paths to skip, relative to the repository root, one per line. |
| `rules` | `''` | Rules with another level than the default, one `<rule>: <level>` per line. |

The action has no outputs. Read the result from the status of the step.
