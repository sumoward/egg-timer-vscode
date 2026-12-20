# Testing

CI runs ESLint, TypeScript compilation, Vitest, a real VS Code extension-host check under Xvfb, and VSIX packaging. The tests exercise deadline math, rejecting a second timer, allowing a separately started bath, and preventing a stale dialog from overwriting a current timer.

[PR #1](https://github.com/sumoward/egg-timer-vscode/pull/1) records a Linux VS Code 1.105.1 check: install the VSIX, start a timer, reload, quit and reopen after expiry, then start the ice bath. Physical sleep, Windows/macOS behavior, a full two-minute manual bath, and coordinating two open windows were not verified.
