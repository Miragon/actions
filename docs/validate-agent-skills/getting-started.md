# Getting started

Check the layout, frontmatter and length of all agent skills in every pull request.

**Requirements:** a repository with at least one committed `SKILL.md`, and a runner with git, such as `ubuntu-latest`.

## Add the step

```yaml
on: pull_request

jobs:
  validate-agent-skills:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: Miragon/actions/validate-agent-skills@d6fa23c44e9ec42a949d73646c963928ccd88229 # v2.1.0
```

The action needs no token and no marketplace. It sets up its own version of Node, which stays active for the later steps of the job, so make it the last step.

## Combine it with validate-claude-code-plugins

[`validate-claude-code-plugins`](../validate-claude-code-plugins/getting-started.md) checks what Claude Code accepts, this action checks how a skill is built. In a repository with a marketplace, use both in one job. The condition lets the second check run when the first one fails:

```yaml
- uses: Miragon/actions/validate-claude-code-plugins@d6fa23c44e9ec42a949d73646c963928ccd88229 # v2.1.0
- uses: Miragon/actions/validate-agent-skills@d6fa23c44e9ec42a949d73646c963928ccd88229 # v2.1.0
  if: ${{ !cancelled() }}
```

## Rules

| Rule | Default level | What it checks |
|---|---|---|
| `skill-structure` | `error` | The skill folder holds only `SKILL.md`, `scripts/`, `references/`, `assets/` and `evals/`. A skill folder that is also a plugin, with a `.claude-plugin/plugin.json`, may hold more. |
| `skill-frontmatter` | `error` | `name` matches the folder, is lowercase-kebab and has at most 64 characters. `description` is set and has at most 1024 characters. |
| `references-are-markdown` | `error` | `references/` holds only Markdown. Code belongs in `scripts/`, templates and data in `assets/`. |
| `skill-length` | `error` | `SKILL.md` has at most 500 lines. |
| `reference-length` | `warning` | A Markdown file in `references/` has at most 500 lines. |

An `error` fails the step. A `warning` only shows up as an annotation on the pull request.

## Change the rules for a repository

Name the rules that need another level, one per line. The levels are `error`, `warning` and `off`:

```yaml
- uses: Miragon/actions/validate-agent-skills@d6fa23c44e9ec42a949d73646c963928ccd88229 # v2.1.0
  with:
    paths: |
      plugins
      .claude/skills
    rules: |
      reference-length: error
      skill-structure: off
    max-skill-lines: 300
```

## Inputs

| Input | Default | What it does |
|---|---|---|
| `paths` | `'.'` | Folders to search for committed `SKILL.md` files, relative to the repository root, one per line. The step fails when one of them holds no skill. |
| `rules` | `''` | Rules with another level than the default, one `<rule>: <level>` per line. |
| `max-skill-lines` | `'500'` | Most lines a `SKILL.md` may have. |
| `max-reference-lines` | `'500'` | Most lines a Markdown file in `references/` may have. |

The action has no outputs. Read the result from the status of the step.
