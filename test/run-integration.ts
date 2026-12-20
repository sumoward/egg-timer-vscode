import { runTests } from '@vscode/test-electron';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

async function main(): Promise<void> {
  const profile = await mkdtemp(join(tmpdir(), 'egg-timer-vscode-'));
  try {
    await runTests({
      version: '1.105.1',
      vscodeExecutablePath: process.env.VSCODE_EXECUTABLE_PATH,
      extensionDevelopmentPath: resolve(__dirname, '../..'),
      extensionTestsPath: join(__dirname, 'integration.js'),
      launchArgs: [
        '--disable-extensions',
        '--skip-welcome',
        '--user-data-dir', join(profile, 'user-data'),
        '--extensions-dir', join(profile, 'extensions'),
      ],
    });
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
