---
title: Overview
sidebar: false
aside: false
editLink: false
lastUpdated: false
---

# Miragon Actions

GitHub Actions we use in our own repositories. Each action has its own folder, all share one version.

| Action | What it does |
|---|---|
| [`pin-npm-dependencies`](./pin-npm-dependencies/getting-started.md) | Fails the pull request when a `package.json` uses a version range, `latest` or a git branch instead of an exact version. |

## Use an action

Reference the folder of the action and pin the commit of a release:

```yaml
- uses: Miragon/actions/pin-npm-dependencies@<commit-sha> # v1.0.0
```

Dependabot and Renovate read the version comment and update both. The [releases](https://github.com/Miragon/actions/releases) list what changed. A breaking change in one action raises the major version for all.
