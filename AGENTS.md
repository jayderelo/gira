## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on `jayderelo/gira`, using the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Tooling

JS/TS only; Rust uses `cargo`.

- **Package manager: pnpm**, pinned in `package.json`'s `packageManager` field. Commit `pnpm-lock.yaml`: the Tauri CLI falls back to npm without it.
- **Everything goes through `vp`** (Vite+, installed globally). Never run `pnpm`, `npm`, `npx`, `yarn` or `bun` directly.
  - Dependencies: `vp install`, `vp add`, `vp remove` (these run pnpm).
  - Toolchain: `vp dev`, `vp build`, `vp check`, `vp lint`, `vp fmt`, `vp test`. Don't call Vite, Vitest, Oxlint, Oxfmt or `tsc` directly.
  - `package.json` scripts: `vp run <script>`.
  - Binaries: `vp exec <bin>` for installed ones, `vp dlx <pkg>` for one-off packages.
- **Tauri:** run the CLI with `vp exec tauri <command>` (no `tauri` script). In `tauri.conf.json`, set `beforeDevCommand` to `vp dev` and `beforeBuildCommand` to `vp build`, not `vp run …`. Tauri commands that call pnpm themselves (such as `tauri add`) are fine.

## Conventions

- **File and directory names are kebab-case**, React components included (`theme-provider.tsx`, `app.tsx`). Rename generated files that arrive otherwise, such as a template's `App.tsx`. Exceptions are only names another tool dictates: Rust `snake_case` modules, `Cargo.toml`/`Cargo.lock`, Tauri's generated `src-tauri/icons/`, and uppercase repo docs like `AGENTS.md`. Oxlint's `unicorn/filename-case` enforces it for TS/JS in `vp check`.
