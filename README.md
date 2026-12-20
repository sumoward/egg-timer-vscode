# egg, exactly. — VS Code extension

A little timer for a better breakfast, right in your VS Code status bar. Part of the [egg, exactly. series](https://sumoward.github.io/egg-timer-site/).

## Install

1. Use VS Code desktop 1.105 or newer. Download the `.vsix` from the [latest GitHub release](https://github.com/sumoward/egg-timer-vscode/releases/latest).
2. From the download directory, install it with the VS Code CLI:

   ```sh
   code --install-extension egg-timer-vscode-1.0.0.vsix
   ```

   Substitute the filename you downloaded if the version differs. If `code` isn't on your PATH, run **Extensions: Install from VSIX…** from the Command Palette instead.

## Use the timer

1. Lower large, fridge-cold eggs into boiling water and keep a gentle boil.
2. Click **egg, exactly.** in the status bar, or search for **egg, exactly.** in the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`). Choose **Soft** (6 min, runny & golden), **Medium** (8 min, a jammy centre), or **Hard** (11 min, firm all the way).
3. When the completion dialog appears, transfer the eggs to ice water, then select **Start Ice Bath**. This starts a new 2-minute countdown; it never starts automatically. If you dismiss the boil dialog, you can start the ice bath later from the status bar or Command Palette.

To stop a running timer, select **Cancel Timer**. Starting a second timer won't replace one already running. The countdown uses a saved end time, so reloading the window doesn't reset it. An overdue completion appears when VS Code resumes or is reopened.

## Limitations

- VS Code's notification API doesn't play a looping alarm. The completion dialog stays open until you dismiss it, but it doesn't bring VS Code to the foreground.
- VS Code can't show a dialog while it's closed or the computer is asleep. Look for the alert after returning to VS Code.
- Use one VS Code window for cooking. Open windows have separate extension hosts and don't coordinate their live countdowns.
- Desktop VS Code only; this extension does not run on vscode.dev. It isn't published to the Marketplace.

## Build and test

With Node.js 22 or newer:

```sh
npm ci
npm run lint
npm run build
npm test
xvfb-run -a npm run test:integration  # Linux; omit xvfb-run -a if already using a display
npm run package
```

CI builds, tests, and packages the extension. Pushing a `v<version>` tag matching `package.json` attaches the tested `.vsix` to a GitHub release.

## Documentation

- Wiki: https://github.com/sumoward/egg-timer-vscode/wiki
- AI lessons learned: https://github.com/sumoward/egg-timer-vscode/wiki/AI-Lessons-Learned

Seed pages for the wiki are kept in [`wiki/`](wiki/) in this repository until they are published to the GitHub wiki.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Participation is covered by [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). For security issues, see [SECURITY.md](SECURITY.md).

## Licence

MIT — see [LICENSE](LICENSE).
