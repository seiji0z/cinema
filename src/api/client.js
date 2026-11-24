/**
 * Custom error class representing API and network failures.
 */
export class ApiError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   * @param {boolean} [retryable=false]
   */
  constructor(code, message, retryable = false) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.retryable = retryable;
  }
}

// Latency and failure configuration from environment
const ENV_LATENCY_MIN = Number(import.meta.env?.VITE_API_LATENCY_MIN) || 500;
const ENV_LATENCY_MAX = Number(import.meta.env?.VITE_API_LATENCY_MAX) || 900;
const ENV_FAIL_RATE = Number(import.meta.env?.VITE_API_FAIL_RATE) || 0.0;

// Startup URL query parameter overrides (e.g. ?latency=2000&fail=0.3)
let overrideLatency = null;
let overrideFailRate = null;

if (typeof window !== "undefined" && window.location?.search) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.has("latency")) {
      const parsed = Number(searchParams.get("latency"));
      if (!isNaN(parsed) && parsed >= 0) {
        overrideLatency = parsed;
      }
    }
    if (searchParams.has("fail")) {
      const parsed = Number(searchParams.get("fail"));
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
        overrideFailRate = parsed;
      }
    }
  } catch {
    // Ignore URL parse errors
  }
}

/**
 * Simulates network latency, abort signals, and configurable failure rates.
 * @template T
 * @param {() => T | Promise<T>} producer
 * @param {{ latency?: number, signal?: AbortSignal }} [options]
 * @returns {Promise<T>}
 */
export async function respond(producer, { latency, signal } = {}) {
  if (signal?.aborted) {
    throw new ApiError("aborted", "Request was aborted.", false);
  }

  // Determine delay duration
  let delay = latency;
  if (delay === undefined) {
    if (overrideLatency !== null) {
      delay = overrideLatency;
    } else {
      delay =
        ENV_LATENCY_MIN +
        Math.random() * Math.max(0, ENV_LATENCY_MAX - ENV_LATENCY_MIN);
    }
  }

  // Wait with AbortSignal support
  if (delay > 0) {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (signal) signal.removeEventListener("abort", onAbort);
        resolve();
      }, delay);

      function onAbort() {
        clearTimeout(timer);
        signal.removeEventListener("abort", onAbort);
        reject(new ApiError("aborted", "Request was aborted.", false));
      }

      if (signal) {
        signal.addEventListener("abort", onAbort);
      }
    });
  }

  // Check simulated failure
  const failRate = overrideFailRate !== null ? overrideFailRate : ENV_FAIL_RATE;
  if (failRate > 0 && Math.random() < failRate) {
    throw new ApiError(
      "network",
      "Something went wrong. Please try again.",
      true
    );
  }

  return await producer();
}
