/** Indian mobile number helpers. Pure functions, safe in browser and server. */

export const INDIA_DIAL_CODE = "+91";

/** Strip everything except digits, and drop a leading +91 / 91 / 0 prefix. */
export function toNationalDigits(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

/** Valid Indian mobile: exactly 10 digits starting with 6, 7, 8 or 9. */
export function isValidIndianMobile(input: string): boolean {
  return /^[6-9]\d{9}$/.test(toNationalDigits(input));
}

/** Returns the E.164 number (+91XXXXXXXXXX) or null when invalid. */
export function toE164India(input: string): string | null {
  const digits = toNationalDigits(input);
  return /^[6-9]\d{9}$/.test(digits) ? `${INDIA_DIAL_CODE}${digits}` : null;
}

/** "+91 98765 43210" for display. */
export function formatIndianMobile(e164: string): string {
  const d = toNationalDigits(e164);
  if (d.length !== 10) return e164;
  return `${INDIA_DIAL_CODE} ${d.slice(0, 5)} ${d.slice(5)}`;
}

export function phoneValidationMessage(input: string): string | null {
  const digits = toNationalDigits(input);
  if (!digits) return "Enter your mobile number.";
  if (digits.length !== 10) return "Mobile numbers have 10 digits.";
  if (!/^[6-9]/.test(digits)) return "Indian mobile numbers start with 6, 7, 8 or 9.";
  return null;
}

export const OTP_LENGTH = 6;
export const RESEND_COOLDOWN_SECONDS = 30;
