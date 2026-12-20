# AI Lessons Learned — Egg, exactly — VS Code

## A dialog can finish after its timer has been replaced

[Devin Review on PR #1](https://github.com/sumoward/egg-timer-vscode/pull/1) found that dismissing a duplicate boil alert could erase a newer saved countdown. The agent made completion re-read `globalState` and check that it still describes the original timer before writing. The mocked extension regression covers the stale dialog; checks also passed in a real VS Code 1.105.1 extension host.

## Editor notifications are not system alarms

Linux verification showed that reload and reopen preserve the deadline. It did not show a looping alarm or automatic window focus, neither of which the extension provides. One extension host restoring saved state is not the same as live coordination across two windows. Physical sleep and Windows/macOS behavior were not verified.
