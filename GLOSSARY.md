# Gira

A personal, single-user desktop client for one Jira Cloud project and its Scrum board. Jira stays the system of record; Gira keeps a local copy so reading and searching never wait on the network.

## Jira concepts

**Connection**:
The Jira site, Atlassian account and API token Gira acts as. There is exactly one.
_Avoid_: Account, login, session

**Project**:
The one Jira project whose issues Gira mirrors, chosen during setup.
_Avoid_: Workspace

**Board**:
The one Jira Scrum board Gira presents, chosen during setup. Its columns, ordering and sprints come from Jira.
_Avoid_: Kanban, workspace

**Active sprint**:
The **Board**'s currently open sprint, as Jira reports it, regardless of whether its end date has passed.

**Backlog**:
**Project** issues on the **Board** that are not in any open sprint, in Jira's rank order.

**Parent**:
The issue another issue belongs to: an epic for a story, or a story for a **Sub-task**. Jira's legacy Epic Link and its parent field are both shown as Parent.
_Avoid_: Epic Link

**Sub-task**:
An issue that belongs to a **Parent** story or task. On the **Board** it appears only as progress on its **Parent**'s card, never as its own card.

## Local data

**Replica**:
The durable local copy of Jira data for the **Connection**'s **Project** and **Board**. Never authoritative; Jira always wins.
_Avoid_: Cache, database, local store

**Sync scope**:
A slice of the **Replica** that is refreshed from Jira as a unit, such as project issues, sprint membership, or one issue's comments.

**Locked**:
The state of the **Replica** after a definite authentication failure (rejected or expired token, or a different account): its data is hidden until the **Connection** is re-validated. Network failures never lock it.

**Purge**:
Deleting data from the **Replica**: all of it on logout, or a single issue when Jira says it is gone or forbidden.

## Changes

**Mutation**:
A change the user asks Gira to make in Jira, such as a status change or a new comment.
_Avoid_: Edit, write, update

**Pending mutation**:
A **Mutation** sent to Jira that has no outcome yet. Every view shows it as already applied, except new comments.

**Mutation outcome**:
How a **Mutation** ended: **Confirmed** (Jira accepted it), **Rejected** (Jira refused it), or **Uncertain** (the response was lost, so Jira must be checked before anything is retried).
_Avoid_: Saved, failed

## Views

**Issue panel**:
The side panel showing one issue while the surrounding list or **Board** stays visible.

**Issue page**:
The full-window view of one issue.
_Avoid_: Issue workspace, detail view
