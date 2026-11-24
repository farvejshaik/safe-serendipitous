/**
 * Retries a call when the browser couldn't reach the server at all ("Failed to fetch"),
 * e.g. while the server is waking up or the connection blips. Real server errors are not retried.
 */
export function isNetworkError(error: unknown): boolean {
  return error instanceof TypeError && /fetch|network|load failed/i.test(error.message);
}

export async function withNetworkRetry<T>(fn: () => Promise<T>, attempts = 3, delayMs = 800): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i >= attempts || !isNetworkError(error)) throw error;
      await new Promise((r) => setTimeout(r, delayMs * i));
    }
  }
}
