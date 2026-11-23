import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { ArrowRight, Check, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { completeOnboarding } from "@/lib/auth/auth.functions";
import { INTEREST_OPTIONS, MAX_INTERESTS, MIN_INTERESTS, NAME_MAX } from "@/lib/auth/onboarding";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/onboarding")({
  beforeLoad: ({ context }) => {
    if (context.auth.onboardingComplete) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Set up your profile | RaaVe" },
      { name: "description", content: "Tell RaaVe your name and the things you love so we can suggest people who share them." },
      { property: "og:title", content: "Set up your profile | RaaVe" },
      { property: "og:description", content: "Tell RaaVe your name and the things you love so we can suggest people who share them." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const save = useServerFn(completeOnboarding);
  const router = useRouter();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = name.trim();
  const nameError = !trimmed
    ? "Tell us what to call you."
    : !/^[\p{L}\p{M} .'-]+$/u.test(trimmed)
      ? "Use letters, spaces, apostrophes or hyphens."
      : null;
  const interestError =
    interests.length < MIN_INTERESTS ? `Pick at least ${MIN_INTERESTS} interests.` : null;

  function toggle(i: string) {
    setError(null);
    setInterests((cur) =>
      cur.includes(i) ? cur.filter((x) => x !== i) : cur.length >= MAX_INTERESTS ? cur : [...cur, i],
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (nameError || interestError || saving) return;
    setSaving(true);
    setError(null);
    try {
      await save({ data: { firstName: trimmed, interests } });
      await router.invalidate();
      await navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "We couldn't save your profile. Please try again.");
      setSaving(false);
    }
  }

  return (
    <section className="relative overflow-hidden bg-gradient-soft">
      <div aria-hidden className="glow-purple absolute -left-32 top-0 size-[520px] opacity-70" />
      <div aria-hidden className="glow-pink absolute -right-24 bottom-0 size-[420px] opacity-60" />
      <div className="container-page relative flex min-h-[calc(100dvh-72px)] items-center justify-center py-12">
        <motion.form
          onSubmit={onSubmit}
          noValidate
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-xl rounded-[32px] border border-border bg-card p-6 shadow-float sm:p-9"
        >
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
            <Sparkles className="size-6" />
          </span>
          <h1 className="mt-6 text-3xl font-extrabold text-foreground">Set up your profile</h1>
          <p className="mt-2 text-muted-foreground">Two quick things and you're in.</p>

          <label htmlFor="firstName" className="mt-8 block text-sm font-bold text-foreground">
            Your name
          </label>
          <input
            id="firstName"
            autoComplete="given-name"
            maxLength={NAME_MAX}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            aria-invalid={touched && !!nameError}
            aria-describedby="name-help"
            placeholder="e.g. Ananya"
            className={cn(
              "mt-2 h-14 w-full rounded-2xl border bg-background px-4 text-lg font-semibold text-foreground outline-none transition-shadow placeholder:font-normal placeholder:text-text-subtle focus:ring-2 focus:ring-ring/40",
              touched && nameError ? "border-destructive" : "border-input",
            )}
          />
          <p id="name-help" className={cn("mt-2 text-sm", touched && nameError ? "text-destructive" : "text-muted-foreground")}>
            {touched && nameError ? nameError : "This is how other people will see you."}
          </p>

          <fieldset className="mt-8">
            <legend className="text-sm font-bold text-foreground">What are you into?</legend>
            <p className={cn("mt-1 text-sm", touched && interestError ? "text-destructive" : "text-muted-foreground")}>
              {touched && interestError
                ? interestError
                : `Pick ${MIN_INTERESTS} to ${MAX_INTERESTS}. ${interests.length} selected.`}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((i) => {
                const on = interests.includes(i);
                const full = !on && interests.length >= MAX_INTERESTS;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggle(i)}
                    aria-pressed={on}
                    disabled={full}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40",
                      on
                        ? "border-transparent bg-gradient-primary text-primary-foreground shadow-soft"
                        : "border-border bg-background text-foreground hover:border-primary/40 hover:text-primary",
                    )}
                  >
                    {on && <Check className="size-3.5" />}
                    {i}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="mt-6 rounded-xl bg-accent px-4 py-3 text-sm font-medium text-accent-foreground">
              {error}
            </p>
          )}

          <Button type="submit" variant="hero" size="xl" className="mt-8 w-full" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="animate-spin" /> Saving…
              </>
            ) : (
              <>
                Continue <ArrowRight />
              </>
            )}
          </Button>
        </motion.form>
      </div>
    </section>
  );
}
