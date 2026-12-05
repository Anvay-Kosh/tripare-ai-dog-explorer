# CI/CD Pipeline Documentation (`docs/CICD.md`)

## 1. GitHub Actions Workflows (`.github/workflows/`)

Tripare AI ships two secret-free GitHub Actions workflows under `.github/workflows/`:

### A. Main Verification & Optional Native Build ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml))

- **Triggers:** `push` to `main` or `develop`, `pull_request` targeting `main`, and `workflow_dispatch` (with optional `run_android_build: true`).
- **Concurrency:** Supersedes in-progress runs on the same branch/PR (`cancel-in-progress: true`).
- **Runner & Toolchain:** `ubuntu-latest`, Node.js `22`, `pnpm` `10` (plus JDK `17` & preinstalled Android SDK when native build is dispatched).
- **Jobs:**
  1. `verify` (runs on every push & PR, fast lightweight gate):
     - `pnpm install --frozen-lockfile`
     - `pnpm typecheck` (`tsc --noEmit`, strict mode)
     - `pnpm lint` (`eslint .`)
     - `pnpm format:check` (`prettier --check .`)
     - `pnpm test -- --ci` and `npm test -- --ci`
     - `pnpm exec expo config --type public > /dev/null`
  2. `android-build` (runs on manual `workflow_dispatch` with `run_android_build: true`):
     - Configures `ANDROID_HOME` and accepts SDK licenses non-interactively
     - Runs `pnpm exec expo prebuild --platform android --no-install`
     - Executes `./gradlew assembleDebug --no-daemon` to verify real native Android compilation without requiring release signing secrets.

### B. Scheduled Live API Smoke Check ([`.github/workflows/live-api-smoke.yml`](../.github/workflows/live-api-smoke.yml))

- **Triggers:** Weekly Monday `06:00 UTC` cron and `workflow_dispatch`.
- **Purpose:** Keeps live Dog API v2 network validation ([`scripts/validate-dataset.ts`](../scripts/validate-dataset.ts)) isolated from deterministic PR gating so temporary external API outages never falsely block code merges.

---

## 2. Expo EAS Workflows (`.eas/workflows/`)

For cloud builds using Expo Application Services ([`eas.json`](../eas.json) profiles `development`, `preview`, and `production`):

- [`.eas/workflows/ci-checks.yml`](../.eas/workflows/ci-checks.yml): Runs `typecheck`, `lint`, `format:check`, and `jest` before kicking off `android` (`preview` APK) and `ios` (`development` simulator) EAS builds.
- [`.eas/workflows/release-builds.yml`](../.eas/workflows/release-builds.yml): Manual `workflow_dispatch` pipeline gated on quality checks to produce `preview` or `production` builds (`app-bundle` + iOS release).

> _Note:_ Running EAS Workflows on Expo servers requires linking an Expo project ID (`eas init`) and configuring EAS credentials / plan build minutes.

---

## 3. Maestro E2E Execution

[`.maestro/offline-explorer.yaml`](../.maestro/offline-explorer.yaml) covers the full online → filter → detail → traits → gallery → attribution → favorites → airplane-mode restart → offline search flow:

```bash
pnpm test:e2e
```
