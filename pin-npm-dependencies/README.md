# pin-npm-dependencies

A GitHub Action for npm, yarn and pnpm that fails the pull request when a `package.json` uses a version range, `latest` or a git branch instead of an exact version.

## Why

`"axios": "^1.7.2"` installs the newest `1.x` release at install time; on March 31, 2026 that was a hijacked `axios@1.14.1` carrying a remote access trojan. A lockfile holds only until someone adds or updates a package, which coding agents and update bots do in their pull requests. Exact versions turn every update into a change someone reviews ([Why pin](https://miragon.github.io/actions/pin-npm-dependencies/why-pin)).

## What you get

- **A red check before any install script runs.** Each finding fails the job with an annotation on its `package.json`.
- **Exact versions and commit SHAs pass.** Git tags pass too, though they can move ([Rules](https://miragon.github.io/actions/pin-npm-dependencies/reference/rules)).
- **Every field that installs a package.** `dependencies`, `devDependencies`, `optionalDependencies`, and `peerDependencies` on request; transitive versions stay with your lockfile ([Guarantees and limits](https://miragon.github.io/actions/pin-npm-dependencies/guarantees)).
- **Whole monorepos in one step.** Every `package.json` outside `node_modules`, `.git`, `dist` and `build`, or one package, or a list of files ([Monorepos](https://miragon.github.io/actions/pin-npm-dependencies/monorepos)).
- **One required check across repositories.** Report first, pin, then enforce ([Roll out](https://miragon.github.io/actions/pin-npm-dependencies/rollout)).
- **Nothing leaves the runner.** No network request, no token, no changed files.

## Install

Add the step to a pull request job, before the install:

```yaml
on: pull_request

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - name: Enforce pinned dependencies
        uses: Miragon/actions/pin-npm-dependencies@7ed43556ba43415ebdcd8c63947b43147b4ab2ec # v1.2.0

      - run: npm ci
```

Optional inputs choose the files and dependency fields: [Inputs and output](https://miragon.github.io/actions/pin-npm-dependencies/reference/inputs).

## Get started

1. Open a pull request that adds the step.
2. The check fails on each range: write the version your lockfile installs (`npm ls`, `yarn why`, `pnpm why`), or a commit SHA for a git dependency, and reinstall.
3. Push `package.json` and the lockfile, and the check turns green.

[Getting started](https://miragon.github.io/actions/pin-npm-dependencies/getting-started) walks through it and [Fix findings](https://miragon.github.io/actions/pin-npm-dependencies/fixing) pins each kind of finding and stops tools from writing new ranges.

The [overview of all actions](../README.md) has the links for help, security and contributing.
