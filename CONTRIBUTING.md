# Contributing

## Run the checks

The actions run on Node 24 and have no runtime dependencies. The dev dependencies only check the code.

```sh
npm ci
npm run verify
```

`verify` runs every check below except the mutation tests. Run a single one while you work:

| Command | What it checks |
|---|---|
| `npm test` | Unit tests of each action in `<action>/test/` and the guardrail tests in `test/guardrails/` |
| `npm run lint` | Code rules, with [Oxlint](https://oxc.rs) |
| `npm run lint:deadcode` | Unused files, exports and dependencies, with [knip](https://knip.dev) |
| `npm run lint:boundaries` | Which module may import which, with [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) |
| `npm run test:mutation` | Whether the unit tests notice a change to the code, with [Stryker](https://stryker-mutator.io). Runs once per action and fails when one scores below 80. For a single action: `ACTION=pin-npm-dependencies npx stryker run` |

[`test.yml`](.github/workflows/test.yml) runs the unit tests and integration jobs that use each action itself (`uses: ./<action>`) on every push and pull request.

The job `CI gate` succeeds only when every other job in `test.yml` succeeded. Add each new job to its `needs`; a guardrail test fails when one is missing.

A surviving mutant in the Stryker output shows a change that no unit test notices. Add a test for it, unless the mutant behaves the same as the original code.

## Code rules

[`.oxlintrc.json`](.oxlintrc.json) holds the rules and limits. Two of them shape the code:

- **One class per module.** A file in `<action>/src/` holds its `require` constants, private constants and one class, and exports only that class. A stateless helper is a `#private` or `static` method of the class that needs it, not a function next to it or a `utils` file. Only `index.js` and tests are exempt.
- **The environment stays at the edge.** Only `index.js` and `action-inputs.js` read `process`, and only `index.js` prints.

[`test/guardrails/lint-rules-fire.test.js`](test/guardrails/lint-rules-fire.test.js) proves that the rules report. When you configure a new rule, add a fixture that breaks it.

New packages are dev dependencies only, pinned to an exact version and at least 7 days old. [`.npmrc`](.npmrc) enforces the last two.

## Module boundaries

[`.dependency-cruiser.cjs`](.dependency-cruiser.cjs) holds the rules. For every action:

- An action never imports another one.
- There are no cycles, and production code imports no npm package and no test.

- `pin-policy.js`, every `*-report.js`, `action-inputs.js` and `input-error.js` import no other module of the action. The policy and the reports import no Node module either.
- A `*-locator.js` imports only `input-error.js` from its action.

[`test/guardrails/boundaries-fire.test.js`](test/guardrails/boundaries-fire.test.js) breaks each rule once. Add an import there when you add a rule.

## The pinned Claude Code

`validate-claude-code-plugins` installs the Claude Code version in [`validate-claude-code-plugins/package.json`](validate-claude-code-plugins/package.json). Dependabot updates it once a month as `fix(deps)`, so each update becomes a release and reaches consumers as their own pull request. To run the action on a local repository:

```sh
npm ci --prefix validate-claude-code-plugins --ignore-scripts
node validate-claude-code-plugins/node_modules/@anthropic-ai/claude-code/install.cjs
GITHUB_WORKSPACE=<path to the repository> node validate-claude-code-plugins/src/index.js
```

## The pinned Node

`validate-agent-skills` sets up the Node version in [`validate-agent-skills/action.yml`](validate-agent-skills/action.yml), because GitHub runs JavaScript actions on Node 24 at most. No bot updates that version, so raise it by hand to a release that is at least 7 days old. To run the action on a local repository:

```sh
GITHUB_WORKSPACE=<path to the repository> node validate-agent-skills/src/index.js
```

## Agent instructions

Instructions for coding agents go into [`AGENTS.md`](AGENTS.md). `CLAUDE.md` only points to it, and `validate-agent-instructions` checks that in `test.yml`. To run the action on a local repository:

```sh
GITHUB_WORKSPACE=<path to the repository> node validate-agent-instructions/src/index.js
```

The rules of the action rest on how Claude Code reads these files, described in its [docs on `AGENTS.md`](https://code.claude.com/docs/en/memory#agents-md). Nothing reports a change there, so compare the docs with this table from time to time:

| Rule | Behaviour it rests on |
|---|---|
| `reference-only` | A `CLAUDE.md` imports a file with `@AGENTS.md`. |
| `no-unread-agents-md` | Claude Code reads an `AGENTS.md` only without a `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working directory or above it. |
| `no-local-files` | `CLAUDE.local.md` is personal and also replaces `AGENTS.md`. `AGENTS.local.md` and `AGENTS.override.md` are not read. |

When it changed, adapt the rules. In both cases, update the date in [`getting-started.md`](docs/validate-agent-instructions/getting-started.md#why-these-rules).

## Docs that follow the code

[`test/guardrails/docs-in-sync.test.js`](test/guardrails/docs-in-sync.test.js) compares the docs with the code. When you change a rule or an input, update [`rules.md`](docs/pin-npm-dependencies/reference/rules.md), or the page with the inputs ([`inputs.md`](docs/pin-npm-dependencies/reference/inputs.md), `getting-started.md` of [`validate-claude-code-plugins`](docs/validate-claude-code-plugins/getting-started.md), [`validate-agent-skills`](docs/validate-agent-skills/getting-started.md) and [`validate-agent-instructions`](docs/validate-agent-instructions/getting-started.md)) and `action.yml`, in the same pull request.

## Add an action

1. Create a folder in the root, named like the action. It holds `action.yml`, `README.md`, `src/index.js` and `test/`. The folder is part of the public reference (`Miragon/actions/<action>@…`), so renaming it later breaks every consumer.
2. Add the action to the matrix of the mutation tests in [`test.yml`](.github/workflows/test.yml), and at least one integration job with `uses: ./<action>` that is listed in the `needs` of `CI gate`.
3. Add `docs/<action>/getting-started.md`, its sidebar in [`config.ts`](docs/.vitepress/config.ts) and a row in the tables of the [README](README.md) and the [docs overview](docs/index.md).

[`test/guardrails/actions-complete.test.js`](test/guardrails/actions-complete.test.js) treats every root folder with an `action.yml` as an action and fails when one of these is missing.

## Repository layout

| Path | What it holds |
|---|---|
| `<action>/action.yml` | Inputs and the entry point of the action |
| `<action>/src/` | The code. `index.js` reads the inputs, runs the check and sets the exit code |
| `<action>/test/` | The unit tests, named after the file they test: `pin-policy.test.js` tests `pin-policy.js` |
| [`test/guardrails/`](test/guardrails) | The tests that hold for all actions, the Oxlint plugin and its fixtures |
| [`docs/`](docs) | The VitePress docs site, one folder per action |

## Preview the docs

```sh
cd docs
npm ci
npm run dev
```

[`docs.yml`](.github/workflows/docs.yml) builds the site on pull requests and publishes it to [miragon.github.io/actions](https://miragon.github.io/actions/) from `main`. The kit in `docs/.vitepress/miragon/` comes from the Miragon corporate identity; `npm run check:kit` fails when it was edited here.

## Commits and releases

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `docs:`, …). [Release Please](.github/workflows/release.yml) opens a release pull request from them; merging it tags the release. All actions share this version, and a breaking change in one raises the major version for all. There is no floating major tag, because consumers pin the commit SHA.

The examples in the READMEs and the docs pin the SHA of the latest release. Release Please can only write the version, because the SHA does not exist before its pull request is merged. So [`update-examples.yml`](.github/workflows/update-examples.yml) runs after each release, opens a pull request with the new SHA and version, and merges it once the checks pass.
