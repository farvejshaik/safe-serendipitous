/** Maps Clerk API errors to short, friendly messages without exposing personal data. */

type ClerkLikeError = {
  status?: number;
  retryAfter?: number;
  errors?: { code?: string; message?: string; longMessage?: string }[];
  message?: string;
  name?: string;
};

export function clerkErrorCode(error: unknown): string | undefined {
  return (error as ClerkLikeError | null)?.errors?.[0]?.code;
}

export function friendlyAuthError(error: unknown): string {
  const e = (error ?? {}) as ClerkLikeError;
  const code = clerkErrorCode(error);

  if (e.status === 429 || code === "too_many_requests") {
    const wait = e.retryAfter ? ` Try again in ${Math.ceil(e.retryAfter)} seconds.` : " Please wait a moment.";
    return `Too many attempts.${wait}`;
  }

  switch (code) {
    case "strategy_for_user_invalid":
    case "oauth_provider_not_enabled":
    case "form_identifier_not_allowed":
      return "Google sign-in isn't enabled yet. Please try again later.";
    case "external_account_exists":
    case "identifier_already_signed_in":
    case "session_exists":
      return "You're already signed in.";
    case "oauth_access_denied":
      return "Google sign-in was cancelled. Try again when you're ready.";
    case "captcha_invalid":
    case "captcha_unavailable":
      return "We couldn't verify you're human. Refresh the page and try again.";
  }

  if (e.name === "ClerkOfflineError" || (typeof navigator !== "undefined" && navigator.onLine === false)) {
    return "You seem to be offline. Check your connection and try again.";
  }
  if (e.message && /network|fetch/i.test(e.message)) {
    return "We couldn't reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
