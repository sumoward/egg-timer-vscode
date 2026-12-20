import { describe, expect, it } from 'vitest';
import { acknowledgeTimer, countdown, remainingSeconds, startTimer } from '../src/timer';

describe('egg timer', () => {
  it.each([
    ['soft', 360],
    ['medium', 480],
    ['hard', 660],
  ] as const)('starts a %s boil for %i seconds', (kind, seconds) => {
    expect(startTimer(undefined, kind, 5000)).toEqual({
      phase: 'running', kind, endsAt: 5000 + seconds * 1000,
    });
  });

  it('derives the countdown from the saved end, even after a long pause', () => {
    const timer = startTimer(undefined, 'soft', 5000)!;
    const restored = { ...timer };
    expect(countdown(remainingSeconds(restored, 5001))).toBe('6:00');
    expect(countdown(remainingSeconds(restored, 67000))).toBe('4:58');
    expect(countdown(remainingSeconds(restored, 364999))).toBe('0:01');
    expect(remainingSeconds(restored, 365000)).toBe(0);
    expect(remainingSeconds(restored, 1000000)).toBe(0);
  });

  it('refuses to start another timer until the current one is handled', () => {
    const timer = startTimer(undefined, 'soft', 5000);
    expect(startTimer(timer, 'hard', 6000)).toBeUndefined();
    expect(startTimer(timer, 'hard', 900000)).toBeUndefined();
    expect(startTimer(timer, 'ice', 900000)).toBeUndefined();
  });

  it('waits for the cook to start the ice bath after boiling', () => {
    expect(startTimer(undefined, 'ice', 5000)).toBeUndefined();
    const boil = startTimer(undefined, 'medium', 5000)!;
    const ready = acknowledgeTimer(boil);
    expect(ready).toEqual({ phase: 'readyForIce' });
    const ice = startTimer(ready, 'ice', 500000)!;
    expect(ice).toEqual({ phase: 'running', kind: 'ice', endsAt: 620000 });
    expect(acknowledgeTimer(ice)).toBeUndefined();
    expect(startTimer(ready, 'hard', 500000)?.kind).toBe('hard');
  });
});
