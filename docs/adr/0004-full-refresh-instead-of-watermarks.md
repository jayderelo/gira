# Periodic full refresh instead of incremental watermarks

The **Project** has about 2,100 issues, so Gira syncs with three simple loops instead of checkpointed incremental sync:

1. **Recent changes:** `project = <Project> AND updated >= <last successful poll − 5 min>`. Every 30 s while the window is visible, every 2 min while hidden.
2. **Board poll:** the **Active sprint** and **Backlog** from the agile API, for membership and rank order, on the same timing.
3. **Full refresh:** every issue in the **Project**, on startup and every 30 min. It replaces the issue set, so issues missing from a complete refresh are **Purged**. A refresh that does not complete changes nothing.

The only sync state stored is the last successful time for each **Sync scope**.

## Considered Options

- **Watermarks, catch-up passes, resumable pagination and separate reconciliation scans**, as in the original handoff, which was sized for 20,000 issues: rejected. A full refresh costs roughly 20–40 search requests, API-token traffic is subject only to burst rate limits, and a full replace detects deletions, moves and lost access without extra machinery.

## Consequences

If the **Project** grows by an order of magnitude, or refreshes become noticeably slow, revisit this before adding incremental machinery piecemeal.
