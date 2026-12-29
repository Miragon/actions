# Getting started

Check a Claude Code marketplace and all its plugins in every pull request.

**Requirements:** a repository with a `.claude-plugin/marketplace.json`, and a runner with Node 18 or newer, npm and git, such as `ubuntu-latest`.

## Add the step

```yaml
on: pull_request

jobs:
  validate-claude-code-plugins:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: Miragon/actions/validate-claude-code-plugins@5a09154b8f3160116b1a0a3f7f6f65b0bcf1a3e1 # v2.1.1
```

The action installs a pinned version of Claude Code, so a new Claude Code release never fails an unrelated pull request. An update of it arrives as a new version of this action. It needs no token, no Claude login and no API key.

## What it checks

It runs `claude plugin validate --strict`, which treats warnings as errors, on:

1. the marketplace, `.claude-plugin/marketplace.json`
2. every committed `.claude-plugin/plugin.json`, in any folder, also when the marketplace does not list the plugin
3. every folder the marketplace names as a local `source`

Plugins from other repositories are not checked. The step fails when the marketplace is missing or when there is no plugin to check.

## Read the result

The action checks everything, also after a failure. Each invalid file gets an annotation and the reasons in the log, and the last lines list them all:

```txt
1 of 3 are invalid:
  plugins/a/.claude-plugin/plugin.json
```

To see the same result on your machine, run `claude plugin validate --strict plugins/a/.claude-plugin/plugin.json`. Another Claude Code version can report other findings.

## Inputs

| Input | Default | What it does |
|---|---|---|
| `root-path` | `'.'` | Folder that holds `.claude-plugin/marketplace.json`, relative to the repository root. Only plugins below it are checked. |

The action has no outputs. Read the result from the status of the step.
