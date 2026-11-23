import { useRef, useState } from "react";
import { useAuth, useSignIn } from "@clerk/tanstack-react-start";
import { Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { friendlyAuthError } from "@/lib/auth/clerk-errors";

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="shrink-0">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.730-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.090C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.950 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

/** Google-only sign-in. New members are created automatically on first Google sign-in. */
export function GoogleSignInCard({ redirectTo = "/dashboard" }: { redirectTo?: string }) {
  const { isLoaded } = useAuth();
  const { signIn } = useSignIn();
  const [error, setError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const busy = useRef(false);

  async function continueWithGoogle() {
    if (busy.current) return;
    busy.current = true;
    setRedirecting(true);
    setError(null);
    try {
      const origin = window.location.origin;
      const { error: err } = await signIn.sso({
        strategy: "oauth_google",
        redirectUrl: `${origin}${redirectTo}`,
        redirectCallbackUrl: `${origin}/sso-callback`,
      });
      if (err) throw err;
      // On success the browser is on its way to Google; keep the loading state.
    } catch (err) {
      setError(friendlyAuthError(err));
      setRedirecting(false);
      busy.current = false;
    }
  }

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-[32px] border border-border bg-card p-6 shadow-float sm:p-9">
      <div aria-hidden className="glow-pink pointer-events-none absolute -right-24 -top-24 size-64 opacity-70" />
      <div className="relative">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-cool text-primary-foreground shadow-soft">
          <Sparkles className="size-6" />
        </span>
        <h1 className="mt-6 text-3xl font-extrabold text-foreground">Welcome to RaaVe</h1>
        <p className="mt-2 text-muted-foreground">
          Log in or create your account in one tap with Google. New here? This creates your account too.
        </p>

        {error && (
          <p role="alert" className="mt-6 rounded-xl bg-accent px-4 py-3 text-sm font-medium text-accent-foreground">
            {error}
          </p>
        )}

        {/* Google's light-theme button colors, per Google branding guidelines. */}
        <button
          type="button"
          onClick={() => void continueWithGoogle()}
          disabled={!isLoaded || redirecting}
          className="mt-8 inline-flex h-12 w-full items-center justify-center gap-[10px] rounded-full border border-[#747775] bg-[#FFFFFF] px-3 text-[14px] leading-5 text-[#1F1F1F] transition-shadow hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-70"
          style={{ fontFamily: "'Google Sans', 'Plus Jakarta Sans', sans-serif", fontWeight: 500 }}
        >
          {redirecting || !isLoaded ? <Loader2 aria-hidden="true" className="size-[18px] animate-spin" /> : <GoogleLogo />}
          <span>{redirecting ? "Opening Google…" : "Continue with Google"}</span>
        </button>

        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-brand-purple" /> No passwords. We only use your name and email.
        </p>
      </div>
    </div>
  );
}
