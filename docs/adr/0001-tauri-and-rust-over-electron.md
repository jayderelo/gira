# Tauri and Rust rather than Electron

Gira is a Tauri v2 app. Rust owns everything that touches the network, the disk or credentials: the Jira client, the **Replica**, sync and **Mutations**. TypeScript/React owns presentation only, and later the ADF editor conversion, because the editor ecosystem is JavaScript. The author is strongest in TypeScript, and an all-TypeScript Electron app (with `better-sqlite3`) would have avoided a second language and Rust/TypeScript type drift. Rendering would be the same either way, since WebView2 is Chromium. We chose Tauri because Gira stays resident in the tray on a Cloud PC, where Electron's extra ~150–300 MB of idle memory is a constant cost.

## Consequences

- The frontend never talks to Jira or SQLite directly. It calls typed Tauri commands and listens for change events.
- Types are shared through `tauri-specta`, accepting that it is still a release candidate, because it also generates types for events.
