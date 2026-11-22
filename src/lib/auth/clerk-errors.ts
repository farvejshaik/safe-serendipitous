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
    case "form_code_incorrect":
      return "That code isn't right. Check the SMS and try again.";
    case "verification_expired":
      return "This code has expired. Tap “Resend code” to get a new one.";
    case "verification_failed":
      return "Too many incorrect attempts. Request a new code to continue.";
    case "form_param_format_invalid":
    case "form_identifier_invalid":
    case "form_param_value_invalid":
      return "That mobile number doesn't look right. Please check it.";
    case "phone_number_not_allowed":
    case "unsupported_country_code":
      return "SMS sign-in isn't available for this number yet.";
    case "strategy_for_user_invalid":
    case "form_identifier_not_allowed":
      return "Phone sign-in isn't enabled yet. Please try again later.";
    case "captcha_invalid":
    case "captcha_unavailable":
      return "We couldn't verify you're human. Refresh the page and try again.";
    case "session_exists":
      return "You're already signed in.";
  }

  if (e.name === "ClerkOfflineError" || (typeof navigator !== "undefined" && navigator.onLine === false)) {
    return "You seem to be offline. Check your connection and try again.";
  }
  if (e.message && /network|fetch/i.test(e.message)) {
    return "We couldn't reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
