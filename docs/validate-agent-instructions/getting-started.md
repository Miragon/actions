# Getting started

Keep the instructions for coding agents in `AGENTS.md` only, and make sure that Claude Code reads every one of them.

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

The action needs no token and does not change the Node version of the job, so it can also be a step in an existing job. It checks the committed files in all folders and passes when there are none.

## Rules

| Rule | What it checks |
|---|---|
| `reference-only` | A `CLAUDE.md` is optional. When there is one, it contains exactly `@AGENTS.md`, is no symlink and has an `AGENTS.md` next to it. |
| `agents-md-is-read` | An `AGENTS.md` has a `CLAUDE.md` next to it when there is one in a folder above. The same holds next to a `.claude/CLAUDE.md`. |
| `no-local-files` | `CLAUDE.local.md`, `AGENTS.local.md` and `AGENTS.override.md` are not committed. |

Every finding fails the step and shows up as an annotation on the pull request.

So a repository has two valid setups: only `AGENTS.md` files, or a `CLAUDE.md` next to each `AGENTS.md` with this one line:

```md
@AGENTS.md
```

## Why these rules

By default, Claude Code reads an `AGENTS.md` only when there is no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working directory or above it. One `CLAUDE.md` in the root therefore hides the `AGENTS.md` files in all folders below, unless each has its own reference. The [Claude Code docs](https://code.claude.com/docs/en/memory#agents-md) describe the details. Last checked on 2026-12-29, with Claude Code 2.1.358.

A personal `CLAUDE.local.md` that is not committed has the same effect, and no check in CI can see it. If you use one in a repository without `CLAUDE.md` files, set **Project instructions** to `claude-md-and-agents-md` in `/config`.

## Skip folders

Name the paths to skip as globs, one per line:

```yaml
- uses: Miragon/actions/validate-agent-instructions@99f445b339c32d451bd2412cec900fcb883c1fa7 # v2.0.0
  with:
    ignore: |
      templates/**
      **/fixtures/**
```

An ignored file counts as missing, so ignore the whole folder and not only one of its files.

## Inputs

| Input | Default | What it does |
|---|---|---|
| `ignore` | `''` | Globs for paths to skip, relative to the repository root, one per line. |

The action has no outputs. Read the result from the status of the step.
