# Releasing Focsd

How a change becomes an npm release, and the one-time setup the workflows need. Versions follow [Semantic Versioning](https://semver.org); what counts as a breaking change is in [VERSIONING.md](VERSIONING.md).

## How a release happens

1. Every pull request that changes a published package adds a changeset: `pnpm changeset`, pick the packages, pick `patch`, `minor` or `major`, and write one line for the changelog. All `@focsd-dev/*` packages and the `focsd` CLI share one version (a Changesets `fixed` group).
2. Pull requests merge into `main` with a [Conventional Commits](https://www.conventionalcommits.org) title (`feat: …`, `fix: …`, `docs: …`); commitlint checks it.
3. When CI passes on `main`, the Release workflow opens (or updates) a **"chore: version packages"** pull request that bumps the versions and writes the changelogs.
4. Merging that pull request publishes every package to npm, then creates one git tag and one GitHub release for the shared version (`v1.2.0`, notes merged from every package's changelog by `scripts/release-notes.mjs`), and opens a pull request with the API baseline in `api/`.
5. The Docs workflow deploys the site after CI passes on `main`; the [changelog page](https://focsd.dev/changelog/) is built from the packages' `CHANGELOG.md` files, so it updates with each release.

Before publishing, `pnpm check:packages` builds and packs every package and runs [publint](https://publint.dev) and [Are the Types Wrong?](https://arethetypeswrong.github.io) on the tarballs.

## One-time setup

### Accounts

- **npm:** the organization `focsd` (free for public packages).
- **Cloudflare:** a Pages project named `focsd` and the custom domain `focsd.dev` (Pages → Custom domains). HTTPS is automatic.
- **GitHub:** this repository, public before the first npm publish (npm provenance needs a public repository).

### Repository secrets (Settings → Secrets and variables → Actions)

| Secret | Used by | Notes |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Docs | A token with **Cloudflare Pages: Edit**. |
| `CLOUDFLARE_ACCOUNT_ID` | Docs | Shown on the Cloudflare dashboard's overview. |
| `NPM_TOKEN` | Release | **First publish only.** A granular token with publish rights for `@focsd-dev/*` and `focsd`. Delete it once trusted publishing is set up. |
| `RELEASE_APP_PRIVATE_KEY` | Release, Update visual baselines, Dependabot | The release bot's private key (below). Add it under **Dependabot** secrets too. |
| `RELEASE_TOKEN` | Release | Legacy fallback for the release bot: a fine-grained token with Contents and Pull requests (read and write). Not needed once the App is set up. |
| `MCP_REGISTRY_PRIVATE_KEY` | Release | Lists `@focsd-dev/mcp` and `https://focsd.dev/mcp` in the [MCP Registry](https://registry.modelcontextprotocol.io) as `dev.focsd/mcp`. Hex Ed25519 key whose public half is served at `https://focsd.dev/.well-known/mcp-registry-auth`. Run `scripts/mcp-registry-key.sh` to create both. Without it, the registry step skips. |

The release bot's client ID goes in a **variable** (Settings → Secrets and variables → Actions → Variables): `RELEASE_APP_CLIENT_ID`. Add it as a Dependabot secret of the same name too: Dependabot runs read Dependabot secrets only.

### The release bot (GitHub App)

GitHub starts no workflow for a commit, branch or pull request made with the built-in `GITHUB_TOKEN`, and holds a pull request run for approval. The "Version packages" pull request, the visual baseline commit, the Dependabot lockfile repair and Dependabot auto-merge therefore act through a small GitHub App instead. Its tokens last an hour and reach this repository only.

1. Settings (your account) → Developer settings → GitHub Apps → **New GitHub App**. Name it (for example `focsd-release-bot`), turn off Webhook, and give it repository permissions **Contents: Read and write** and **Pull requests: Read and write**. Only this account can install it.
2. Create it, note the **Client ID**, and generate a **private key** (a `.pem` file).
3. Install the App on `SunTribe1/focsd` only.
4. Add `RELEASE_APP_CLIENT_ID` (Actions variable and Dependabot secret) and `RELEASE_APP_PRIVATE_KEY` (Actions secret and Dependabot secret).

Without the App everything still runs, as before: the Release workflow starts the full CI on the Version packages pull request itself, and you approve held runs by hand.

### npm trusted publishing (no long-lived token)

npm lets a package trust this repository's Release workflow, which then publishes with a short-lived OIDC token. A package must exist on npm before it can trust a workflow, so:

1. Publish 1.0.0 once with `NPM_TOKEN` set.
2. For each of the 11 packages, open its page on the npm website, then Settings → **Trusted publishing**, choose GitHub Actions, and enter owner `SunTribe1`, repository `focsd`, workflow `release.yml`.
3. Delete the `NPM_TOKEN` secret. Later releases publish through OIDC, with provenance.

### Branch protection

Protect `main` with a ruleset (Settings → Rules → Rulesets): require a pull request, require the status check **`CI result`** (the one job that sums up CI; jobs the plan skips count as passed), and block force pushes and deletion. Do **not** require branches to be up to date: with it, every merge sends every other open pull request (Dependabot's included) through a full rerun. Instead CI on `main` runs the Chromium browser jobs for what the push changed, which catches two changes that pass apart and fail together. Add **Require code scanning results** (tool CodeQL, security alerts "High or higher"), so a pull request that introduces a high alert cannot merge. If the repository moves to a GitHub organization, require a merge queue instead and add `merge_group:` to the CI triggers. The other repository settings are under "Repository settings" below.

### Repository settings

- **General → Pull Requests:** allow squash merging only, with the pull request title as the commit message; turn on "Always suggest updating pull request branches", "Allow auto-merge" and "Automatically delete head branches".
- **Actions → General:** workflow permissions "Read repository contents"; allow GitHub Actions to create pull requests (the Release workflow opens the "Version packages" pull request); require approval for workflows from first-time contributors.
- **Rules → Rulesets:** besides `main`, a tag ruleset for `v*` that restricts updates and deletions (not creation: the Release workflow creates the tag).
- **Security:** private vulnerability reporting, Dependabot alerts and security updates, secret scanning with push protection, and CodeQL default setup. Dependabot groups all security updates into one pull request; the Dependabot workflow repairs its lockfile and turns on auto-merge for patch and minor updates (majors wait for review).
- **npm:** for each package, trusted publishing for `SunTribe1/focsd`, workflow `release.yml`, allowed to run `npm publish`; then delete `NPM_TOKEN`. Trusted publishing also adds the provenance attestation.

### Visual baselines

The CI visual job compares against Linux screenshots. To record them, run Actions → **Update visual baselines** on a pull request's branch (it refuses `main`). It commits `apps/playground/e2e/__screenshots__/linux/` to that branch; with the release bot set up, that commit starts CI by itself. Run it again after any intended visual change. Every browser job in CI and the baselines job use the `mcr.microsoft.com/playwright` image pinned by digest; keep its tag equal to the installed `@playwright/test`.

### Pins

Every workflow pins actions to a commit SHA (the tag is in a comment) and the Playwright image to a digest. Dependabot proposes action bumps weekly, two weeks after their release; read the release notes before merging one, because the release job can publish. Bump the Playwright image by hand in `ci.yml` (five jobs) and `visual-baselines.yml` whenever `@playwright/test` changes, then re-record the baselines.

## Smoke test after a release

```sh
npx -y @focsd-dev/mcp                      # starts and waits on stdio (Ctrl+C to quit)
claude mcp add focsd -- npx -y @focsd-dev/mcp
```

Then open https://focsd.dev, a component page, the theme builder, `/changelog/` and `/llms.txt`.
