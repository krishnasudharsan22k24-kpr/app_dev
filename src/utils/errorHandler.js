/**
 * Extracts a safe, user-friendly message from an unknown error.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) {
    return fallback;
  }

  if (typeof error === 'string') {
    return error.trim() || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === 'object' && typeof error.message === 'string') {
    return error.message;
  }

  return fallback;
}

/**
 * Logs errors consistently in development without crashing production flows.
 */
export function handleAppError(context, error, fallback) {
  const message = getErrorMessage(error, fallback);
  if (__DEV__) {
    console.error(`[RentRoost:${context}]`, error);
  }
  return { ok: false, error: message };
}
