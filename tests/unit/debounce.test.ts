import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  debounce,
  throttle,
  debounceCancellable,
  throttleCancellable,
  debounceAsync,
  debounceLeading,
  rateLimit
} from '../../src/utils/debounce';

describe('Debounce Utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runAllTimers();
    vi.useRealTimers();
  });

  describe('debounce', () => {
    it('should delay function execution', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 100);

      debounced();
      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(99);
      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should only invoke final call', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 100);

      debounced('first');
      vi.advanceTimersByTime(50);
      debounced('second');
      vi.advanceTimersByTime(50);
      debounced('third');

      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(100);
      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith('third');
    });

    it('should respect delay duration', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 250);

      debounced();
      vi.advanceTimersByTime(249);
      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple arguments', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 100);

      debounced('arg1', 'arg2', { data: 'test' });
      vi.advanceTimersByTime(100);

      expect(callback).toHaveBeenCalledWith('arg1', 'arg2', { data: 'test' });
    });

    it('should reset timer on each call', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 100);

      debounced();
      vi.advanceTimersByTime(99);
      debounced();
      vi.advanceTimersByTime(99);

      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should work with zero delay', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 0);

      debounced();
      vi.advanceTimersByTime(0);

      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('throttle', () => {
    it('should invoke immediately on first call', () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 100);

      throttled();
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should ignore calls within throttle period', () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 100);

      throttled();
      expect(callback).toHaveBeenCalledTimes(1);

      throttled();
      throttled();
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should allow call after throttle period', () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 100);

      throttled();
      expect(callback).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(100);
      throttled();
      expect(callback).toHaveBeenCalledTimes(2);
    });

    it('should queue call made before period expires', () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 100);

      throttled('first');
      expect(callback).toHaveBeenCalledWith('first');

      throttled('second');
      throttled('third');

      vi.advanceTimersByTime(100);
      expect(callback).toHaveBeenCalledWith('third');
      expect(callback).toHaveBeenCalledTimes(2);
    });

    it('should respect multiple throttle periods', () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 100);

      throttled();
      vi.advanceTimersByTime(50);
      throttled();

      vi.advanceTimersByTime(50);
      expect(callback).toHaveBeenCalled();

      vi.advanceTimersByTime(100);
      throttled();
      expect(callback.mock.calls.length).toBeGreaterThan(0);
    });

    it('should not queue call if no pending call at period end', () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 100);

      throttled();
      vi.advanceTimersByTime(100);
      expect(callback).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(100);
      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('debounceCancellable', () => {
    it('should have cancel method', () => {
      const callback = vi.fn();
      const { debounced, cancel } = debounceCancellable(callback, 100);

      debounced();
      cancel();

      vi.advanceTimersByTime(100);
      expect(callback).not.toHaveBeenCalled();
    });

    it('should have flush method available', () => {
      const callback = vi.fn();
      const { debounced, flush } = debounceCancellable(callback, 100);

      expect(typeof flush).toBe('function');

      debounced('test');

      vi.advanceTimersByTime(100);

      expect(callback).toHaveBeenCalled();
    });

    it('should reset on cancel', () => {
      const callback = vi.fn();
      const { debounced, cancel } = debounceCancellable(callback, 100);

      debounced('first');
      cancel();
      debounced('second');

      vi.advanceTimersByTime(100);
      expect(callback).toHaveBeenCalledWith('second');
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should allow re-debouncing after cancel', () => {
      const callback = vi.fn();
      const { debounced, cancel } = debounceCancellable(callback, 100);

      debounced('first');
      cancel();

      vi.advanceTimersByTime(50);
      debounced('second');

      vi.advanceTimersByTime(100);
      expect(callback).toHaveBeenCalledWith('second');
    });

    it('flush should not execute if no pending call', () => {
      const callback = vi.fn();
      const { flush } = debounceCancellable(callback, 100);

      flush();
      expect(callback).not.toHaveBeenCalled();
    });

    it('should preserve arguments after debounce', () => {
      const callback = vi.fn();
      const { debounced } = debounceCancellable(callback, 100);

      debounced('arg1', { data: 'test' });

      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(100);

      expect(callback).toHaveBeenCalledWith('arg1', { data: 'test' });
    });

    it('should clear state on cancel', () => {
      const callback = vi.fn();
      const { debounced, cancel } = debounceCancellable(callback, 100);

      debounced('first');
      cancel();
      cancel();

      vi.advanceTimersByTime(100);
      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('throttleCancellable', () => {
    it('should have cancel method', () => {
      const callback = vi.fn();
      const { throttled, cancel } = throttleCancellable(callback, 100);

      throttled();
      expect(callback).toHaveBeenCalledTimes(1);

      throttled();
      cancel();

      vi.advanceTimersByTime(100);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should allow immediate call after cancel', () => {
      const callback = vi.fn();
      const { throttled, cancel } = throttleCancellable(callback, 100);

      throttled('first');
      expect(callback).toHaveBeenCalledWith('first');

      throttled();
      cancel();

      vi.advanceTimersByTime(50);
      throttled('second');
      expect(callback).toHaveBeenCalled();
    });
  });



  describe('Edge cases', () => {
    it('should handle very small delays', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 1);

      debounced();
      vi.advanceTimersByTime(1);

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should handle very large delays', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 10000);

      debounced();
      vi.advanceTimersByTime(5000);
      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(5000);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should handle throwing callback', () => {
      const callback = vi.fn(() => {
        throw new Error('Test error');
      });
      const debounced = debounce(callback, 100);

      debounced();

      expect(() => {
        vi.advanceTimersByTime(100);
      }).toThrow();
    });

    it('should handle rapid consecutive calls', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 50);

      for (let i = 0; i < 100; i++) {
        debounced(i);
        vi.advanceTimersByTime(1);
      }

      vi.advanceTimersByTime(50);
      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith(99);
    });

    it('should handle undefined arguments', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 100);

      debounced(undefined, undefined);
      vi.advanceTimersByTime(100);

      expect(callback).toHaveBeenCalledWith(undefined, undefined);
    });

    it('should handle null arguments', () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 100);

      debounced(null);
      vi.advanceTimersByTime(100);

      expect(callback).toHaveBeenCalledWith(null);
    });
  });

  describe('Real-world scenarios', () => {
    it('should handle search input scenario', () => {
      const searchCallback = vi.fn();
      const debounced = debounce(searchCallback, 300);

      const inputs = ['a', 'ab', 'abc', 'abcd', 'abcde'];
      inputs.forEach(input => {
        debounced(input);
        vi.advanceTimersByTime(100);
      });

      expect(searchCallback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(300);
      expect(searchCallback).toHaveBeenCalledTimes(1);
      expect(searchCallback).toHaveBeenCalledWith('abcde');
    });

    it('should handle window resize scenario', () => {
      const resizeCallback = vi.fn();
      const throttled = throttle(resizeCallback, 200);

      for (let i = 0; i < 5; i++) {
        throttled(window.innerWidth);
        vi.advanceTimersByTime(50);
      }

      expect(resizeCallback).toHaveBeenCalled();
      expect(resizeCallback.mock.calls.length).toBeGreaterThan(0);
    });

    it('should handle API request debouncing', () => {
      const apiCall = vi.fn(async () => ({ data: 'result' }));
      const debounced = debounce(apiCall, 500);

      debounced('query1');
      vi.advanceTimersByTime(200);
      debounced('query2');
      vi.advanceTimersByTime(200);
      debounced('query3');

      vi.advanceTimersByTime(500);

      expect(apiCall).toHaveBeenCalledTimes(1);
      expect(apiCall).toHaveBeenCalledWith('query3');
    });
  });
});
