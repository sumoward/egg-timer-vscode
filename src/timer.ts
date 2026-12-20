export const presets = {
  soft: { label: 'Soft', texture: 'Runny & golden', seconds: 360 },
  medium: { label: 'Medium', texture: 'A jammy centre', seconds: 480 },
  hard: { label: 'Hard', texture: 'Firm all the way', seconds: 660 },
  ice: { label: 'Ice bath', texture: '', seconds: 120 },
} as const;

export type TimerKind = keyof typeof presets;
export type RunningTimer = { phase: 'running'; kind: TimerKind; endsAt: number };
export type TimerState = RunningTimer | { phase: 'readyForIce' } | undefined;

export function startTimer(state: TimerState, kind: TimerKind, now: number): RunningTimer | undefined {
  if (state?.phase === 'running' || (kind === 'ice' && state?.phase !== 'readyForIce')) {
    return undefined;
  }
  return { phase: 'running', kind, endsAt: now + presets[kind].seconds * 1000 };
}

export function acknowledgeTimer(timer: RunningTimer): TimerState {
  return timer.kind === 'ice' ? undefined : { phase: 'readyForIce' };
}

export function remainingSeconds(timer: RunningTimer, now: number): number {
  return Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
}

export function countdown(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
