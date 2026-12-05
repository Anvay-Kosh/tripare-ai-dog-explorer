# CI/CD Pipeline Documentation (`docs/CICD.md`)

## 1. Workflows

Tripare AI ships two secret-free GitHub Actions workflows under `.github/workflows/`:

### A. Main Verification & Native Build (`.github/workflows/ci.yml`)

- **Triggers:** `push` to `main` or `develop`, `pull_request` targeting `main`, and `workflow_dispatch`.
- **Concurrency:** Supersedes in-progress runs on the same branch/PR (`cancel-in-progress: true`).
- **Runner & Toolchain:** `ubuntu-latest`, Node.js `22`, `pnpm` `10` (with store caching via `actions/setup-node@v4`), and JDK `17` (Zulu) + Android SDK for Gradle compilation.
- **Jobs:**
  1. `verify`:
     - `pnpm install --frozen-lockfile`
     - `pnpm typecheck` (`tsc --noEmit`, strict mode)
     - `pnpm lint` (`eslint .`)
     - `pnpm format:check` (`prettier --check .`)
     - `pnpm test -- --ci --coverage` (deterministic mocked Jest + RNTL tests; zero live network dependency)
     - `pnpm exec expo config --type public`
     - `pnpm exec expo export --platform ios --platform web --output-dir dist`
     - Appends verification summary to `$GITHUB_STEP_SUMMARY`.
  2. `android-build` (runs after `verify`):
     - Sets up JDK 17 + Android SDK
     - Runs `pnpm exec expo prebuild --platform android --no-install`
     - Executes `./gradlew assembleDebug --no-daemon` to verify real native Android compilation without requiring release signing secrets.

### B. Scheduled Live API Smoke Check (`.github/workflows/live-api-smoke.yml`)

- **Triggers:** Weekly Monday `06:00 UTC` cron and `workflow_dispatch`.
- **Purpose:** Keeps live Dog API v2 network validation (`scripts/validate-dataset.ts`) isolated from deterministic PR gating so temporary external API outages never falsely block code merges.

## 2. Maestro E2E Execution

`.maestro/offline-explorer.yaml` covers the full online → filter → detail → traits → gallery → attribution → favorites → airplane-mode restart → offline search flow. Run locally on a booted Android emulator or iOS simulator:

```bash
pnpm test:e2e
```

_(Offline airplane-mode toggling on CI runners is best verified on a real device or local emulator; see `docs/TESTING.md`.)_

## 3. Secrets & Failure Handling

- **Secrets Required:** None for CI verification or debug APK builds. EAS production store submission (`eas.json`) uses local or EAS-managed signing credentials outside Git.
- **Failure Handling:** Any failure in `verify` blocks `android-build` and fails the PR check status cleanly.
