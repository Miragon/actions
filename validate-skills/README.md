# validate-skills

A GitHub Action that checks the layout, frontmatter and length of every agent skill in the repository, and lists all findings at once.

## Install

```yaml
on: pull_request

jobs:
  validate-skills:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: Miragon/actions/validate-skills@7ed43556ba43415ebdcd8c63947b43147b4ab2ec # v1.2.0
```

It needs no token and no marketplace. [Getting started](https://miragon.github.io/actions/validate-skills/getting-started) explains the rules, how to change their level per repository and the inputs.

The [overview of all actions](../README.md) has the links for help, security and contributing.
