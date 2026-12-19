/**
 * Creates a debounced function that delays invoking callback until after delay milliseconds
 * have elapsed since the last time the debounced function was invoked
 * @param callback - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return function debounced(...args: Parameters<T>): void {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      callback(...args);
      timeoutId = null;
    }, delay);
  };
}

/**
 * Creates a throttled function that only invokes callback at most once per every delay milliseconds
 * @param callback - Function to throttle
 * @param delay - Delay in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return function throttled(...args: Parameters<T>): void {
    const now = Date.now();
    const timeSinceLastCall = now - lastCall;

    if (timeSinceLastCall >= delay) {
      lastCall = now;
      callback(...args);
    } else {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        lastCall = Date.now();
        callback(...args);
        timeoutId = null;
      }, delay - timeSinceLastCall);
    }
  };
}

/**
 * Creates a debounced function that can be cancelled
 * @param callback - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Object with debounced function and cancel method
 */
export function debounceCancellable<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): {
  debounced: (...args: Parameters<T>) => void;
  cancel: () => void;
  flush: () => void;
} {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;

  const cancel = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    lastArgs = null;
  };

  const flush = (): void => {
    if (timeoutId !== null && lastArgs !== null) {
      cancel();
      callback(...lastArgs);
    }
  };

  const debounced = (...args: Parameters<T>): void => {
    lastArgs = args;

    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      callback(...args);
      timeoutId = null;
      lastArgs = null;
    }, delay);
  };

  return { debounced, cancel, flush };
}

/**
 * Creates a throttled function that can be cancelled
 * @param callback - Function to throttle
 * @param delay - Delay in milliseconds
 * @returns Object with throttled function and cancel method
 */
export function throttleCancellable<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): {
  throttled: (...args: Parameters<T>) => void;
  cancel: () => void;
} {
  let lastCall = 0;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const cancel = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  const throttled = (...args: Parameters<T>): void => {
    const now = Date.now();
    const timeSinceLastCall = now - lastCall;

    if (timeSinceLastCall >= delay) {
      lastCall = now;
      callback(...args);
    } else {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        lastCall = Date.now();
        callback(...args);
        timeoutId = null;
      }, delay - timeSinceLastCall);
    }
  };

  return { throttled, cancel };
}

/**
 * Creates a debounced function with leading edge execution
 * @param callback - Function to debounce
 * @param delay - Delay in milliseconds
 * @param leading - Execute on leading edge (default: false)
 * @returns Debounced function
 */
export function debounceLeading<T extends (...args: any[]) => any>(
  callback: T,
  delay: number,
  leading: boolean = false
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let isLeadingCalled = false;

  return function debounced(...args: Parameters<T>): void {
    const shouldCallLeading = leading && !isLeadingCalled;

    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    if (shouldCallLeading) {
      callback(...args);
      isLeadingCalled = true;
    }

    timeoutId = setTimeout(() => {
      if (!shouldCallLeading) {
        callback(...args);
      }
      isLeadingCalled = false;
      timeoutId = null;
    }, delay);
  };
}

/**
 * Creates a debounced async function
 * @param callback - Async function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced async function
 */
export function debounceAsync<T extends (...args: any[]) => Promise<any>>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => Promise<Awaited<ReturnType<T>>> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let resolvePromise: ((value: Awaited<ReturnType<T>>) => void) | null = null;
  let rejectPromise: ((reason?: any) => void) | null = null;

  return function debounced(...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    return new Promise<Awaited<ReturnType<T>>>((resolve, reject) => {
      resolvePromise = resolve;
      rejectPromise = reject;

      timeoutId = setTimeout(async () => {
        try {
          const result = await callback(...args);
          if (resolvePromise) {
            resolvePromise(result);
          }
        } catch (error) {
          if (rejectPromise) {
            rejectPromise(error);
          }
        } finally {
          timeoutId = null;
          resolvePromise = null;
          rejectPromise = null;
        }
      }, delay);
    });
  };
}

/**
 * Creates a rate-limited function that executes at most once per delay
 * @param callback - Function to rate limit
 * @param delay - Minimum delay between executions in milliseconds
 * @returns Rate-limited function
 */
export function rateLimit<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastExecution = 0;

  return function rateLimited(...args: Parameters<T>): void {
    const now = Date.now();

    if (now - lastExecution >= delay) {
      lastExecution = now;
      callback(...args);
    }
  };
}
