# validate-agents-md

A GitHub Action that checks that `AGENTS.md` is the only source of agent instructions and that Claude Code reads every one of them. It lists all findings at once.

## Install

```yaml
on: pull_request

jobs:
  validate-agents-md:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: Miragon/actions/validate-agents-md@5a09154b8f3160116b1a0a3f7f6f65b0bcf1a3e1 # v2.1.1
```

It needs no token and does not change the Node version of the job. [Getting started](https://miragon.github.io/actions/validate-agents-md/getting-started) explains the rules, how to fix findings and how to skip folders.

The [overview of all actions](../README.md) has the links for help, security and contributing.
