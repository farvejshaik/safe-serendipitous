import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth, useSignIn, useSignUp } from "@clerk/tanstack-react-start";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, MessageSquareText, Pencil, ShieldCheck } from "lucide-react";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { clerkErrorCode, friendlyAuthError } from "@/lib/auth/clerk-errors";
import {
  OTP_LENGTH,
  RESEND_COOLDOWN_SECONDS,
  formatIndianMobile,
  phoneValidationMessage,
  toE164India,
} from "@/lib/auth/phone";

type Step = "phone" | "code";
type Flow = "signIn" | "signUp";

const ease = [0.22, 1, 0.36, 1] as const;

export function PhoneSignInForm({ redirectTo = "/dashboard" }: { redirectTo?: string }) {
  const { isLoaded } = useAuth();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("phone");
  const [flow, setFlow] = useState<Flow>("signIn");
  const [phoneInput, setPhoneInput] = useState("");
  const [phoneE164, setPhoneE164] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const busy = useRef(false); // guards against duplicate OTP requests / double submits

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const phoneError = phoneValidationMessage(phoneInput);

  async function finish(finalize: (p: { navigate: (a: { decorateUrl: (u: string) => string }) => Promise<void> | void }) => Promise<{ error: unknown }>) {
    const { error: finErr } = await finalize({
      navigate: async ({ decorateUrl }) => {
        const url = decorateUrl(redirectTo);
        if (url.startsWith("http")) window.location.href = url;
        else await navigate({ to: url });
      },
    });
    if (finErr) throw finErr;
  }

  async function sendCode(target: string, isResend = false) {
    if (busy.current) return;
    busy.current = true;
    setSending(true);
    setError(null);
    try {
      if (isResend) {
        const { error: err } =
          flow === "signUp"
            ? await signUp.verifications.sendPhoneCode()
            : await signIn.phoneCode.sendCode({ phoneNumber: target });
        if (err) throw err;
      } else {
        const { error: err } = await signIn.phoneCode.sendCode({ phoneNumber: target });
        if (err && clerkErrorCode(err) === "form_identifier_not_found") {
          // New member: create a sign-up with the phone number and verify it by SMS.
          const created = await signUp.create({ phoneNumber: target });
          if (created.error) throw created.error;
          const sent = await signUp.verifications.sendPhoneCode();
          if (sent.error) throw sent.error;
          setFlow("signUp");
        } else if (err) {
          throw err;
        } else {
          setFlow("signIn");
        }
        setPhoneE164(target);
        setStep("code");
      }
      setCode("");
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  async function onSubmitPhone(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    const e164 = toE164India(phoneInput);
    if (!e164) return;
    await sendCode(e164);
  }

  async function verify(value: string) {
    if (busy.current || value.length !== OTP_LENGTH) return;
    busy.current = true;
    setVerifying(true);
    setError(null);
    try {
      if (flow === "signIn") {
        const { error: err } = await signIn.phoneCode.verifyCode({ code: value });
        if (err) throw err;
        if (signIn.status === "complete") {
          await finish((p) => signIn.finalize(p));
          return;
        }
        setError("We need one more check before signing you in. Please contact support.");
      } else {
        const { error: err } = await signUp.verifications.verifyPhoneCode({ code: value });
        if (err) throw err;
        if (signUp.status === "complete") {
          await finish((p) => signUp.finalize(p));
          return;
        }
        setError("Sign-up needs more details than a phone number. Please try again later.");
      }
    } catch (err) {
      const c = clerkErrorCode(err);
      if (c === "verification_expired" || c === "verification_failed") setCooldown(0);
      setError(friendlyAuthError(err));
      setCode("");
    } finally {
      busy.current = false;
      setVerifying(false);
    }
  }

  function changeNumber() {
    setStep("phone");
    setCode("");
    setError(null);
    setCooldown(0);
  }

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-[32px] border border-border bg-card p-6 shadow-float sm:p-9">
      <div aria-hidden className="glow-pink pointer-events-none absolute -right-24 -top-24 size-64 opacity-70" />
      <AnimatePresence mode="wait" initial={false}>
        {step === "phone" ? (
          <motion.form
            key="phone"
            onSubmit={onSubmitPhone}
            noValidate
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.35, ease }}
            className="relative"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-cool text-primary-foreground shadow-soft">
              <MessageSquareText className="size-6" />
            </span>
            <h1 className="mt-6 text-3xl font-extrabold text-foreground">Welcome to RaaVe</h1>
            <p className="mt-2 text-muted-foreground">
              Enter your mobile number and we'll text you a 6-digit code. New here? This creates your
              account too.
            </p>

            <label htmlFor="phone" className="mt-8 block text-sm font-bold text-foreground">
              Mobile number
            </label>
            <div
              className={
                "mt-2 flex h-14 items-center overflow-hidden rounded-2xl border bg-background transition-shadow focus-within:ring-2 focus-within:ring-ring/40 " +
                (touched && phoneError ? "border-destructive" : "border-input")
              }
            >
              <span className="flex h-full items-center gap-1.5 border-r border-input bg-surface-soft px-4 text-base font-bold text-foreground">
                <span aria-hidden>🇮🇳</span> +91
              </span>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98765 43210"
                maxLength={14}
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value.replace(/[^\d\s+-]/g, ""));
                  setError(null);
                }}
                onBlur={() => setTouched(true)}
                aria-invalid={touched && !!phoneError}
                aria-describedby="phone-help"
                className="h-full min-w-0 flex-1 bg-transparent px-4 text-lg font-semibold tracking-wide text-foreground outline-none placeholder:font-normal placeholder:text-text-subtle"
              />
            </div>
            <p id="phone-help" role={touched && phoneError ? "alert" : undefined} className={"mt-2 text-sm " + (touched && phoneError ? "text-destructive" : "text-muted-foreground")}>
              {touched && phoneError ? phoneError : "Indian mobile numbers only, for now."}
            </p>

            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-accent px-4 py-3 text-sm font-medium text-accent-foreground">
                {error}
              </p>
            )}

            <Button type="submit" variant="hero" size="xl" className="mt-6 w-full" disabled={!isLoaded || sending}>
              {sending ? (
                <>
                  <Loader2 className="animate-spin" /> Sending code…
                </>
              ) : !isLoaded ? (
                <>
                  <Loader2 className="animate-spin" /> Loading…
                </>
              ) : (
                <>
                  Send code <ArrowRight />
                </>
              )}
            </Button>
            <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-brand-purple" /> No passwords. Your number stays private.
            </p>
          </motion.form>
        ) : (
          <motion.div
            key="code"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.35, ease }}
            className="relative"
          >
            <button
              type="button"
              onClick={changeNumber}
              className="inline-flex items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Back
            </button>
            <h1 className="mt-5 text-3xl font-extrabold text-foreground">Enter your code</h1>
            <p className="mt-2 text-muted-foreground">We sent a 6-digit code by SMS to</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">{formatIndianMobile(phoneE164)}</span>
              <button
                type="button"
                onClick={changeNumber}
                className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-brand-deep hover:bg-surface-purple"
              >
                <Pencil className="size-3" /> Change
              </button>
            </div>

            <form
              className="mt-8"
              onSubmit={(e) => {
                e.preventDefault();
                void verify(code);
              }}
            >
              <label htmlFor="otp" className="sr-only">
                6-digit code
              </label>
              <InputOTP
                id="otp"
                maxLength={OTP_LENGTH}
                pattern={REGEXP_ONLY_DIGITS}
                value={code}
                onChange={(v) => {
                  setCode(v);
                  setError(null);
                }}
                onComplete={(v: string) => void verify(v)}
                autoFocus
                autoComplete="one-time-code"
                disabled={verifying}
                containerClassName="justify-between"
              >
                <InputOTPGroup className="w-full justify-between gap-2">
                  {Array.from({ length: OTP_LENGTH }).map((_, i) => (
                    <InputOTPSlot
                      key={i}
                      index={i}
                      className="h-14 w-12 rounded-2xl border border-input bg-background text-xl font-extrabold text-foreground first:rounded-2xl last:rounded-2xl sm:w-14"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>

              {error && (
                <p role="alert" className="mt-4 rounded-xl bg-accent px-4 py-3 text-sm font-medium text-accent-foreground">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                variant="hero"
                size="xl"
                className="mt-6 w-full"
                disabled={verifying || code.length !== OTP_LENGTH}
              >
                {verifying ? (
                  <>
                    <Loader2 className="animate-spin" /> Verifying…
                  </>
                ) : (
                  <>
                    Verify & continue <ArrowRight />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-5 text-center text-sm text-muted-foreground">
              Didn't get it?{" "}
              <button
                type="button"
                onClick={() => void sendCode(phoneE164, true)}
                disabled={cooldown > 0 || sending}
                className="font-bold text-brand-purple underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-text-subtle disabled:no-underline"
              >
                {sending ? "Sending…" : cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Clerk bot protection renders here during sign-up */}
      <div id="clerk-captcha" className="mt-4 empty:hidden" />
    </div>
  );
}
