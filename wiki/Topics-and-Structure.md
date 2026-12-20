# Topics and Structure

`src/timer.ts` defines presets, the saved end timestamp and a `readyForIce` state, and calculates remaining time. `src/extension.ts` registers commands, updates the status bar, persists state in `ExtensionContext.globalState`, and checks for overdue completion while the host is running.

The completion dialog is asynchronous: after it closes, the extension checks that storage still describes the same timer before changing it. `package.json` defines the desktop extension entry point, commands and minimum VS Code version. The `test/` suite includes timer math, a mocked extension host, and real extension-host integration.
