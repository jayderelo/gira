# One Connection, one Project, one Scrum Board

Gira supports exactly one **Connection** (one Jira Cloud site with a classic API token), one **Project** (company-managed) and one **Board** (a Scrum board). Kanban boards, team-managed projects, additional boards and multiple sites or accounts are deliberately unsupported. This removes partitioning by account or project, cross-project board handling and board-type branching from the whole design. Anything Gira cannot do is reached through an "Open in Jira" action rather than by widening scope.

The site, **Project** and **Board** are chosen during setup, and Jira field IDs (Story Points, Sprint, Rank) are discovered at runtime. The repository is public, so no tenant-specific identifiers or real ticket data go into code, docs, test data or logs.

## Considered Options

- **Multi-project / multi-board**, as in the original handoff: rejected because every table, sync scope and view would need a partition key, for a single user who works in one project.
- **Scoped API token**: rejected for now. It routes through `api.atlassian.com/ex/jira/{cloudId}`, and its coverage of the rank and backlog agile endpoints is unverified. Classic tokens still expire after at most 365 days, so Gira asks for the expiry date during setup and warns 14 days before it.
