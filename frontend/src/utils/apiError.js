/**
 * Extract a user-friendly message from an API error.
 * Distinguishes real validation errors from an unreachable / misconfigured backend
 * so the UI does not blame the user's credentials when the server is down.
 */
const GENERIC_ERRORS = ['Not Found', 'Internal Server Error', 'Bad Gateway', 'Service Unavailable', 'Gateway Timeout'];

export const getApiErrorMessage = (err, fallback) => {
  const response = err?.response;

  if (response) {
    const data = response.data;
    if (typeof data === 'string' && data.trim() && !data.trim().startsWith('<')) {
      return data.trim();
    }
    if (data?.message) {
      if (response.status === 404 && /application not found/i.test(data.message)) {
        return 'Backend server is not available right now. Please try again later.';
      }
      return data.message;
    }
    if (data?.error && !GENERIC_ERRORS.includes(data.error)) {
      return data.error;
    }
    if (response.status === 404) {
      return 'Backend server is not available right now. Please try again later.';
    }
    if (response.status >= 500) {
      return 'Server error. Please try again in a moment.';
    }
    return fallback;
  }

  // No HTTP response: network failure, timeout, CORS block, or backend down.
  if (!err?.code && err?.message && !/network error/i.test(err.message)) {
    return err.message;
  }
  return 'Cannot reach the server. Please check your internet connection or try again later.';
};
