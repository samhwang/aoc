import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { timing } from './index';

beforeEach(() => {
  vi.spyOn(console, 'time').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('timing', () => {
  it('returns the callback result and ends the timer', () => {
    const timeEnd = vi.spyOn(console, 'timeEnd').mockImplementation(() => {});

    const result = timing('task', () => 42);

    expect(result).toBe(42);
    expect(timeEnd).toHaveBeenCalledWith('task');
  });

  it('prints the result before ending the timer', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const timeEnd = vi.spyOn(console, 'timeEnd').mockImplementation(() => {});

    timing('part 1', () => {
      const result = 42;
      console.log('PART 1: ', result);
      return result;
    });

    expect(log.mock.invocationCallOrder[0]).toBeLessThan(timeEnd.mock.invocationCallOrder[0]);
  });

  it('ends the timer after an async callback settles', async () => {
    const timeEnd = vi.spyOn(console, 'timeEnd').mockImplementation(() => {});
    let resolve: (value: number) => void;
    const pending = new Promise<number>((done) => {
      resolve = done;
    });

    const result = timing('task', () => pending);

    expect(timeEnd).not.toHaveBeenCalled();

    resolve!(42);
    await expect(result).resolves.toBe(42);
    expect(timeEnd).toHaveBeenCalledWith('task');
  });
});
