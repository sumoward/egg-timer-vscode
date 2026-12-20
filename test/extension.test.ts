import { expect, it, vi } from 'vitest';
import type { ExtensionContext } from 'vscode';
import { activate } from '../src/extension';
import type { TimerState } from '../src/timer';

const { disposable, showInformationMessage } = vi.hoisted(() => ({
  disposable: () => ({ dispose: () => undefined }),
  showInformationMessage: vi.fn(),
}));

vi.mock('vscode', () => ({
  StatusBarAlignment: { Right: 2 },
  window: {
    createStatusBarItem: () => ({ ...disposable(), show: () => undefined }),
    onDidChangeWindowState: disposable,
    showInformationMessage,
  },
  commands: { registerCommand: disposable },
}));

it('does not overwrite an ice bath when another window dismisses the original boil alert', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
  let stored: TimerState = { phase: 'running', kind: 'soft', endsAt: 999_000 };
  const update = vi.fn(async (_key: string, value: TimerState) => { stored = value; });
  const subscriptions: ExtensionContext['subscriptions'] = [];
  const context = { globalState: { get: () => stored, update }, subscriptions } as unknown as ExtensionContext;
  const dialogs: Array<(title: string) => void> = [];
  showInformationMessage.mockImplementation((_message, _options, ...items: { title: string }[]) =>
    new Promise((resolve) => dialogs.push((title) => resolve(items.find((item) => item.title === title)))),
  );

  try {
    activate(context);
    activate(context);
    expect(dialogs).toHaveLength(2);

    dialogs[0]('Start Ice Bath');
    await vi.advanceTimersByTimeAsync(0);
    expect(stored).toEqual({ phase: 'running', kind: 'ice', endsAt: 1_120_000 });

    dialogs[1]('Dismiss');
    await vi.advanceTimersByTimeAsync(0);
    expect(update).toHaveBeenCalledTimes(1);
    expect(stored).toEqual({ phase: 'running', kind: 'ice', endsAt: 1_120_000 });
  } finally {
    subscriptions.forEach((subscription) => subscription.dispose());
    vi.useRealTimers();
    showInformationMessage.mockReset();
  }
});
