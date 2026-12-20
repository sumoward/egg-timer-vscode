import assert from 'node:assert/strict';
import * as vscode from 'vscode';

export async function run(): Promise<void> {
  const extension = vscode.extensions.getExtension('sumoward.egg-timer-vscode');
  assert.ok(extension, 'Extension is installed in the test host');
  await extension.activate();

  const commands = await vscode.commands.getCommands();
  for (const command of ['choose', 'startSoft', 'startMedium', 'startHard', 'startIceBath', 'cancel']) {
    assert.ok(commands.includes(`eggExactly.${command}`), `Registered ${command}`);
  }

  const execute = (command: string) => vscode.commands.executeCommand<boolean>(`eggExactly.${command}`);
  assert.equal(await execute('startIceBath'), false, 'Ice bath cannot start before the boil');
  assert.deepEqual(await Promise.all([execute('startSoft'), execute('startMedium')]), [true, false]);
  assert.equal(await execute('startHard'), false, 'A running timer cannot be replaced');
  assert.equal(await execute('cancel'), true);
  assert.equal(await execute('startMedium'), true, 'A new timer can start after cancellation');
  assert.equal(await execute('cancel'), true);
  assert.equal(await execute('cancel'), false, 'There is no longer a timer');
  console.log('Extension host: command registration, ice bath gating, and single-timer start/cancel passed.');
}
