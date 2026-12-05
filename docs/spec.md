# Gira specification

Gira is a personal, single-user Windows desktop client for one Jira Cloud **Project** and its Scrum **Board**. It keeps a local **Replica** so reading, navigating and searching never wait on the network. Jira stays the system of record for issues, workflows, permissions, sprints and ranking.

This document replaces the original design handoff. Vocabulary is defined in [`GLOSSARY.md`](../GLOSSARY.md); the reasons behind the hard-to-reverse decisions are in [`docs/adr/`](./adr/).

**Repository rule:** this repository is public. No tenant-specific identifiers (site name, project key or name, board IDs, field IDs, account emails) and no real ticket data go into code, docs, test data, issues or logs. Tenant values are entered or discovered at runtime.

## Why

The official Jira UI is slow and cluttered, and its browser session expires after about 15 minutes of inactivity on the corporate Cloud PC. Gira should open instantly from the tray, show cached data immediately, and need the API token re-entered only when it expires (at most once a year).

## Scope

Exactly one **Connection**, one company-managed **Project** and one Scrum **Board**, all chosen during setup ([ADR-0003](./adr/0003-one-connection-project-and-board.md)). Kanban boards, team-managed projects, other boards, and multiple sites or accounts are out of scope.

### v1 reads

- **Board**: the **Active sprint** as columns.
- **Backlog**.
- **My Issues**.
- **Issue panel** and **Issue page**.
- **Search** and the command palette.

### v1 Mutations

- Change status, including by dragging a card to another column.
- Assign.
- Edit summary.
- Add a comment.
- Move an issue to the **Active sprint** or back to the **Backlog**.

### Not in v1

Use "Open in Jira" (available on every issue) for anything else, including:

- rich-text editing of descriptions and comments;
- editing comments;
- @mentions;
- custom-field editors;
- attachment upload or delete;
- ranking, including dragging within a column;
- creating, starting or completing sprints;
- creating issues, links and **Sub-tasks**;
- swimlanes;
- a general project-wide issue list.

## Architecture

Tauri v2 ([ADR-0001](./adr/0001-tauri-and-rust-over-electron.md)).

| Rust backend | React frontend |
| --- | --- |
| Jira HTTP client, rate limiting, retries | Views, navigation, keyboard shortcuts |
| SQLite **Replica** (SQLx), FTS5 search | TanStack Query cache over Rust read commands |
| Sync loops and scheduling | TanStack Router for routing; React state for local UI state |
| **Mutations** and **Pending mutation** state | Drag and drop (dnd-kit), virtualized lists (TanStack Virtual) |
| Credentials (Windows Credential Manager via `keyring`) | Read-only ADF renderer |
| Tray, autostart, single instance, logging (`tracing`) | Presentation of sync state, staleness and outcomes |

- The frontend never calls Jira or SQLite. It calls typed Tauri commands and listens for typed change events. Types are generated with `tauri-specta`.
- The frontend never receives the API token.
- Rust commits to SQLite first, then emits change events naming the affected issues and views. The frontend invalidates the matching queries and re-reads from Rust.
- TanStack Query uses infinite stale time with explicit invalidation. It never refetches on focus, reconnect or mount. Lifecycle signals such as the window being shown or hidden are forwarded to Rust instead.

### Stack

| Area | Choice |
| --- | --- |
| Runtime | Tauri v2, WebView2 |
| Backend | Rust, Tokio, reqwest, Serde, SQLx + SQLite (FTS5), `keyring`, `tracing` |
| Frontend | React, TypeScript, TanStack Router / Query / Virtual, dnd-kit |
| UI | shadcn/ui with the UI SDK base and the Mira style; Tailwind CSS v4; Lucide icons; Inter Variable and JetBrains Mono bundled locally |
| Tooling | Vite+ (Vite, Rolldown, Vitest, Oxlint, Oxfmt), pnpm |
| Tests | Cargo test, Vitest, Playwright (mocked IPC) |

Release-candidate and pre-1.0 packages are acceptable; this is a personal tool.

## Connection and access policy

- **Setup** asks for:
  - the site URL, account email and a dedicated **classic** API token;
  - the token's expiry date.

  It then validates access, lets the user pick the **Project** and **Board**, and discovers field IDs from Jira's field metadata and the **Board** configuration: Story Points, Sprint and Rank.
- The token is stored in Windows Credential Manager. Non-secret settings are stored in app config.
- Gira warns 14 days before the token's expiry date.
- **Access policy** ([ADR-0002](./adr/0002-cached-data-access-policy.md)):

  | Event | Result |
  | --- | --- |
  | 401, revoked or expired token, or a different account | The **Replica** is **Locked** and a "paste new token" prompt appears. The data is kept. |
  | Logout | The whole **Replica** is **Purged**. |
  | 403 or 404 for one issue | That issue is **Purged**. |
  | Network or Jira outage | Data stays visible with a stale banner, with no time limit. |

- No extra encryption of the SQLite file. It lives under `%LOCALAPPDATA%`.

## Replica

### Issue fields

Every sync requests an explicit field list, never `*all`:

- **Standard fields:** key, summary, description (ADF), status, issue type, priority, assignee, reporter, created, updated, resolution, labels, fix versions, components.
- **Agile and hierarchy fields:** Story Points, Sprint (all sprints the issue has been in), Rank, **Parent** (Epic Link and parent shown as one field), sub-tasks and issue links.

Other custom fields are not stored or shown in v1.

### Also stored

- **Board** configuration: columns and their statuses, and the estimation field.
- **Active sprint** metadata.
- Statuses and issue types.
- Users seen on issues.
- Comments, which are loaded when an issue is opened.
- Last successful sync time for each **Sync scope**.
- Raw ADF for descriptions and comments, with extracted plain text for search.

Use stable Jira issue IDs, not keys, as identity.

## Sync

There are three loops, coordinated by Rust ([ADR-0004](./adr/0004-full-refresh-instead-of-watermarks.md)):

| Loop | What | Window visible | Window hidden |
| --- | --- | --- | --- |
| Recent changes | `project = <Project> AND updated >= <last successful poll − 5 min>` | 30 s | 2 min |
| Board poll | **Active sprint** issues and **Backlog** from the agile API, giving membership and rank order | 30 s | 2 min |
| Full refresh | Every **Project** issue; replaces the issue set and **Purges** issues missing from a complete refresh | Startup, then every 30 min | Every 30 min |

- A full refresh that doesn't complete changes nothing.
- Comments refresh when an issue is opened, and every 30 s while it stays open.
- Sync backs off on errors and pauses during sleep. It catches up when the window is shown and on resume.
- All requests go through one HTTP client with bounded concurrency. **Mutations** go before background work.
- On a 429, wait for `Retry-After`, then retry with exponential backoff and jitter.

## Mutations

**Pending mutations** are held in memory in Rust, never written to SQLite. Every read command applies them to its results, so the **Board**, **Backlog**, **Issue panel** and search all agree. SQLite holds only **Confirmed** Jira state.

| Mutation | Shown before Jira confirms? | On an **Uncertain** outcome |
| --- | --- | --- |
| Change status | Yes | Re-read the status, then decide |
| Assign | Yes | Retry once; repeating it is harmless |
| Edit summary | Yes | Retry once; repeating it is harmless |
| Move to sprint / Backlog | Yes | Retry once; repeating it is harmless |
| Add comment | No; pending indicator only | Re-read comments and look for a match. Never resend blindly. |

- **Confirmed:** re-read the affected issue (and **Board** membership if relevant), commit it, then drop the pending state.
- **Rejected:** drop the pending state and show Jira's reason. Keep the user's input, such as an unsent comment.
- Mutations to the same issue are serialized.

## Views

### Board

The **Active sprint** as the **Board**'s configured columns, with no swimlanes.

- Cards follow Jira's rank order. Dragging within a column is disabled.
- **Sub-tasks** don't appear as cards. The **Parent** card shows a "done / total" badge.
- An "Only mine" toggle shows only issues assigned to the user.
- **Dropping a card on another column:**
  - **One valid transition** to that column's statuses, with no required fields: run it.
  - **Several valid transitions:** show a popover to choose one.
  - **The transition needs fields:** offer "Open in Jira".
  - **No valid transition:** the column is dimmed while dragging and won't accept the drop.
- **No Active sprint:** show an empty state linking to the **Backlog**.
- **Active sprint past its end date:** show an "ended N days ago" badge.

### Backlog

A list in rank order, with actions to move issues to the **Active sprint** and back.

### My Issues

Issues assigned to the user that aren't in a Done status, grouped by status and sorted by last updated. A toggle reveals Done and Cancelled issues.

### Issue panel and Issue page

Show the fields above, the description, comments, **Sub-tasks**, links and attachments.

- The description and comments render as read-only ADF.
- Media appears as attachment chips.
- The comment box is plain text: line breaks become ADF paragraphs and URLs become links.

### Search (`Ctrl+K`)

- **Matches:** FTS5 over issue key, summary and description, across every issue in the **Project**.
- **Order:**
  1. Exact key match; a bare number also matches the key with the project prefix.
  2. Unresolved issues.
  3. Done and Cancelled issues.

  Within each group, issues are ordered by relevance, then by most recently updated.
- **Paging:** 50 results at a time, loading more as you scroll.
- **Actions:** the command palette offers actions as well as issues.

### ADF renderer

Our own React renderer covering:

- paragraphs, headings, lists, task lists;
- code, quotes, panels, rules;
- tables, links;
- mentions, emoji, inline status and date.

Anything else appears as a labelled "unsupported content: open in Jira" block. All content is treated as untrusted: no HTML injection, and external links open in the system browser.

### Status bar

Shows the last successful sync, the progress of a running refresh, and whether the **Replica** is stale or **Locked**.

## Lifecycle

- Starts automatically at Windows sign-in with the window hidden.
- Closing the window hides it to the tray; quitting is explicit.
- Single instance only.
- The window is kept alive while hidden so it can reappear instantly.
- No global shortcut, because it would conflict with remote-desktop key handling.
- Light, dark and system themes; native Windows title bar.

## Testing

- **Rust:** sync and **Mutation** logic is tested against a fake Jira HTTP server with synthetic responses. The tests cover:
  - **Uncertain** outcomes;
  - 401, 403, 404 and 429 responses;
  - incomplete full refreshes;
  - **Locked** and **Purge** behaviour.
- **Frontend:** Vitest and Playwright against a mocked IPC layer.
- **Real Jira:** checked only through a manual smoke checklist. Writes go only to an issue chosen by hand. No automated test writes to the real **Project**.

## Packaging

An unsigned, per-user NSIS installer built locally with `tauri build`. It needs no admin rights and installs into `%LOCALAPPDATA%`. Updating means rebuilding and reinstalling; there's no updater.

## Performance targets

To be measured on the Cloud PC with the real **Project**:

| Metric | Target |
| --- | --- |
| Reveal the window from the tray | p95 under 100 ms |
| Cold start to a usable **Board** from the **Replica** | Under 2 s |
| Open a cached issue | p95 under 50 ms |
| Search | p95 under 50 ms |
| Jira requests blocking cached navigation | None |

## Phases

| Phase | Contents |
| --- | --- |
| 0. Spikes | Scaffold (Tauri + Vite+ + shadcn with UI SDK and Mira, using the user's `shadcn init` command); keyring token survives a Cloud PC restart; the classic token covers every required endpoint; the unsigned installer runs on the Cloud PC; prototype ADF renderer checked against ~20 real descriptions, locally and never committed. |
| 1. Skeleton | Tray, autostart, single instance; setup flow (token, expiry, choose **Project** and **Board**, discover fields); **Locked** and **Purge**; SQLite schema and migrations; `tauri-specta` IPC; design tokens and `DESIGN.md`. |
| 2. Read-only client | The three sync loops; **Board**, **Backlog**, My Issues, **Issue panel** and **Issue page**; search and command palette; ADF renderer; status bar. |
| 3. Mutations | **Pending mutation** state in Rust; status changes, including drag and drop; assign; edit summary; add comment; move to sprint or **Backlog**. |
| 4. Hardening | Measure performance on the Cloud PC; failure and recovery tests; accessibility and keyboard pass; installer. |
