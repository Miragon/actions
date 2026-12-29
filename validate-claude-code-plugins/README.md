# validate-claude-code-plugins

A GitHub Action that runs `claude plugin validate --strict` on a Claude Code marketplace and every plugin in the repository, and lists all invalid ones at once.

## Install

```yaml
on: pull_request

jobs:
  validate-claude-code-plugins:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: Miragon/actions/validate-claude-code-plugins@8db3225f943f899fcbb06047122f94fea02f5ad0 # v1.3.0
```

It needs no token, no Claude login and no API key. [Getting started](https://miragon.github.io/actions/validate-claude-code-plugins/getting-started) explains which plugins it finds, its input and what it reports.

The [overview of all actions](../README.md) has the links for help, security and contributing.
