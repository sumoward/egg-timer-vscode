# Setup and Build

Use Node.js 22+ to build, and VS Code desktop 1.105 or later to run. From a cloned checkout:

```sh
npm ci
npm run lint
npm run build
npm test
xvfb-run -a npm run test:integration
npm run package
```

`xvfb-run` supplies a display on headless Linux; omit it when a display is already available. The integration runner normally fetches VS Code 1.105.1 and can use an existing binary via `VSCODE_EXECUTABLE_PATH`. Packaging creates a `.vsix`. A matching `v<version>` tag attaches the tested VSIX to GitHub Releases, not the Marketplace.
