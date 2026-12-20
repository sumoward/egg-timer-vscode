import * as vscode from 'vscode';
import { acknowledgeTimer, countdown, presets, remainingSeconds, startTimer } from './timer';
import type { RunningTimer, TimerKind, TimerState } from './timer';

const brand = 'egg, exactly.';
const method = 'For large, fridge-cold eggs lowered into boiling water. Keep a gentle boil.';
const storageKey = 'timer';
const boilKinds = ['soft', 'medium', 'hard'] as const;

export function activate(context: vscode.ExtensionContext): void {
  const status = vscode.window.createStatusBarItem('eggExactly.timer', vscode.StatusBarAlignment.Right, 100);
  status.name = brand;
  status.command = 'eggExactly.choose';

  let state = context.globalState.get<TimerState>(storageKey);
  let saving = false;
  let alertOpen = false;
  let disposed = false;

  function reportError(error: unknown): void {
    if (!disposed) {
      console.error(brand, error);
      void vscode.window.showErrorMessage(`${brand} Couldn't save the timer.`);
    }
  }

  async function save(next: TimerState): Promise<boolean> {
    saving = true;
    try {
      await context.globalState.update(storageKey, next);
      state = next;
      return true;
    } catch (error) {
      reportError(error);
      return false;
    } finally {
      saving = false;
      refresh();
    }
  }

  async function showCompletion(timer: RunningTimer): Promise<void> {
    const ice = timer.kind === 'ice';
    const startIce = { title: 'Start Ice Bath' };
    const dismiss = { title: 'Dismiss', isCloseAffordance: true };
    const message = ice ? 'Ice bath complete' : `${presets[timer.kind].label} eggs are ready`;
    const detail = ice ? 'Drain the eggs and enjoy.' : 'Transfer the eggs to ice water, then start the 2-minute ice bath.';
    try {
      const choice = await vscode.window.showInformationMessage(
        `${brand} — ${message}`,
        { modal: true, detail },
        ...(ice ? [dismiss] : [startIce, dismiss]),
      );
      if (disposed) return;
      const current = context.globalState.get<TimerState>(storageKey);
      if (current?.phase !== 'running' || current.kind !== timer.kind || current.endsAt !== timer.endsAt) {
        state = current;
        refresh();
        return;
      }
      const next = acknowledgeTimer(timer);
      await save(choice === startIce ? startTimer(next, 'ice', Date.now()) : next);
    } finally {
      alertOpen = false;
    }
  }

  function refresh(): void {
    if (disposed) return;
    if (state?.phase === 'running') {
      const seconds = remainingSeconds(state, Date.now());
      const label = presets[state.kind].label;
      status.text = `$(watch) ${label} ${countdown(seconds)}`;
      status.tooltip = `${brand} — ${label} timer. Click for timer actions.`;
      if (seconds === 0 && !saving && !alertOpen) {
        alertOpen = true;
        void showCompletion(state).catch(reportError);
      }
    } else {
      const ready = state?.phase === 'readyForIce';
      status.text = ready ? '$(watch) Start ice bath' : `$(watch) ${brand}`;
      status.tooltip = ready ? 'Boil complete. Start the ice bath after transferring your eggs.' : method;
    }
  }

  async function start(kind: TimerKind): Promise<boolean> {
    if (saving || alertOpen) return false;
    const next = startTimer(state, kind, Date.now());
    if (!next) {
      void vscode.window.showWarningMessage(
        state?.phase === 'running'
          ? `${brand} A timer is already running. Cancel it before starting another.`
          : `${brand} Start the ice bath after a boil timer finishes.`,
      );
      return false;
    }
    return save(next);
  }

  async function cancel(): Promise<boolean> {
    if (!state || saving || alertOpen) return false;
    return save(undefined);
  }

  async function choose(): Promise<void> {
    const cancelItem = { label: 'Cancel Timer', run: cancel };
    const options = boilKinds.map((kind) => ({
      label: `${presets[kind].label} · ${presets[kind].seconds / 60} min`,
      description: presets[kind].texture,
      run: () => start(kind),
    }));
    const items = state?.phase === 'running' ? [cancelItem] : state?.phase === 'readyForIce'
      ? [{ label: 'Start Ice Bath · 2 min', run: () => start('ice') }, ...options, cancelItem] : options;
    const item = await vscode.window.showQuickPick(items, {
      title: brand,
      placeHolder: state?.phase === 'running' ? 'One timer at a time' : method,
    });
    await item?.run();
  }

  const interval = setInterval(refresh, 250);
  context.subscriptions.push(
    status,
    { dispose: () => { disposed = true; clearInterval(interval); } },
    vscode.window.onDidChangeWindowState(refresh),
    vscode.commands.registerCommand('eggExactly.choose', choose),
    vscode.commands.registerCommand('eggExactly.startSoft', () => start('soft')),
    vscode.commands.registerCommand('eggExactly.startMedium', () => start('medium')),
    vscode.commands.registerCommand('eggExactly.startHard', () => start('hard')),
    vscode.commands.registerCommand('eggExactly.startIceBath', () => start('ice')),
    vscode.commands.registerCommand('eggExactly.cancel', cancel),
  );
  refresh();
  status.show();
}
