# Cached data stays visible until authentication definitely fails

The **Replica** becomes **Locked** only on a definite authentication failure: a 401, a revoked or expired token, or a different account. It is **Purged** entirely on logout, and one issue at a time when Jira returns 403 or 404 for it. Network or Jira outages never lock it: stale data stays visible indefinitely behind a stale banner. The SQLite file is not encrypted beyond the Cloud PC's disk encryption and the Windows profile's permissions.

The handoff proposed an "authorization freshness window" that would hide data after a period with no confirmed access. We rejected it: Gira is single-user on a managed corporate machine, and the window would add failure modes (data vanishing during outages) without protecting against anything the Windows profile doesn't already guard. The user accepted keeping a local copy of the **Project** and a stored API token.
