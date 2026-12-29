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
| [`validate-claude-code-plugins`](./validate-claude-code-plugins/getting-started.md) | Fails the pull request when a Claude Code marketplace or one of its plugins is invalid, and lists all invalid ones at once. |
| [`validate-agent-skills`](./validate-agent-skills/getting-started.md) | Fails the pull request when an agent skill breaks a rule for its layout, frontmatter or length, with a configurable level per rule. |
| [`validate-agent-instructions`](./validate-agent-instructions/getting-started.md) | Fails the pull request when agent instructions live outside of `AGENTS.md`, or when Claude Code would not read an `AGENTS.md`. |

## Use an action

Reference the folder of the action and pin the commit of a release:

```yaml
- uses: Miragon/actions/pin-npm-dependencies@99f445b339c32d451bd2412cec900fcb883c1fa7 # v2.0.0
```

Dependabot and Renovate read the version comment and update both. The [releases](https://github.com/Miragon/actions/releases) list what changed. A breaking change in one action raises the major version for all.
