# Miragon Actions

[![Release](https://img.shields.io/github/v/release/Miragon/actions)](https://github.com/Miragon/actions/releases)
[![Test](https://github.com/Miragon/actions/actions/workflows/test.yml/badge.svg)](https://github.com/Miragon/actions/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/github/license/Miragon/actions)](LICENSE)

GitHub Actions we use in our own repositories. Each action has its own folder, all share one version.

## Actions

| Action | What it does | Docs |
|---|---|---|
| [`pin-npm-dependencies`](pin-npm-dependencies) | Fails the pull request when a `package.json` uses a version range, `latest` or a git branch instead of an exact version | [Getting started](https://miragon.github.io/actions/pin-npm-dependencies/getting-started) |
| [`validate-claude-code-plugins`](validate-claude-code-plugins) | Fails the pull request when a Claude Code marketplace or one of its plugins is invalid, and lists all invalid ones at once | [Getting started](https://miragon.github.io/actions/validate-claude-code-plugins/getting-started) |
| [`validate-agent-skills`](validate-agent-skills) | Fails the pull request when an agent skill breaks a rule for its layout, frontmatter or length, with a configurable level per rule | [Getting started](https://miragon.github.io/actions/validate-agent-skills/getting-started) |
| [`validate-agent-instructions`](validate-agent-instructions) | Fails the pull request when agent instructions live outside of `AGENTS.md`, or when Claude Code would not read an `AGENTS.md` | [Getting started](https://miragon.github.io/actions/validate-agent-instructions/getting-started) |

## Use an action

Reference the folder of the action and pin the commit of a [release](https://github.com/Miragon/actions/releases):

```yaml
- uses: Miragon/actions/pin-npm-dependencies@99f445b339c32d451bd2412cec900fcb883c1fa7 # v2.0.0
```

Dependabot and Renovate read the version comment and update both. A breaking change in one action raises the major version for all.

`pin-npm-dependencies` up to v1.2.4 was released from [Miragon/pin-npm-dependencies](https://github.com/Miragon/pin-npm-dependencies). Its next version is v1.0.0 here, with the same inputs and the same behaviour.

## Help and feedback

- **Documentation:** [miragon.github.io/actions](https://miragon.github.io/actions/)
- **Bugs and ideas:** [open an issue](https://github.com/Miragon/actions/issues)
- **Security:** report vulnerabilities privately via [SECURITY.md](SECURITY.md)

## Contributing

How to run the tests, add an action, preview the docs and release is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Sponsor

We keep these actions open source and maintain them between client projects. If they help you, we'd appreciate it if you give the repository a star or [sponsor it](https://github.com/sponsors/Miragon).

## Credits

Built and maintained by [Miragon](https://miragon.io/), a consultancy for process automation and software architecture.

Looking for more? See [our other tools](https://miragon.io/tools/).

## License

[MIT](LICENSE) © Miragon GmbH
