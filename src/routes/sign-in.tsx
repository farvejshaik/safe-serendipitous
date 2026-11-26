import { createFileRoute, redirect } from "@tanstack/react-router";
import { GoogleSignInCard } from "@/components/auth/GoogleSignInCard";
import { getAuthState } from "@/lib/auth/auth.functions";
import { withNetworkRetry } from "@/lib/auth/retry";

const SAFE_REDIRECTS = ["/dashboard", "/onboarding", "/discover"] as const;
type SafeRedirect = (typeof SAFE_REDIRECTS)[number];

export const Route = createFileRoute("/sign-in")({
  // Only allow known in-app destinations, never arbitrary URLs.
  validateSearch: (search: Record<string, unknown>): { redirect?: SafeRedirect } => {
    const r = search["redirect"];
    return SAFE_REDIRECTS.includes(r as SafeRedirect) ? { redirect: r as SafeRedirect } : {};
  },
  beforeLoad: async () => {
    // If the server can't be reached, just show the login page instead of crashing.
    const state = await withNetworkRetry(() => getAuthState()).catch(() => null);
    if (state?.userId) {
      throw redirect({ to: state.onboardingComplete ? "/discover" : "/onboarding" });
    }
  },
  head: () => ({
    meta: [
      { title: "Log in to RaaVe" },
      { name: "description", content: "Log in or create your RaaVe account in one tap with Google." },
      { property: "og:title", content: "Log in to RaaVe" },
      { property: "og:description", content: "Log in or create your RaaVe account in one tap with Google." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const { redirect: to } = Route.useSearch();
  return (
    <section className="relative overflow-hidden bg-gradient-soft">
      <div aria-hidden className="bg-dots absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div aria-hidden className="glow-purple absolute -left-32 top-0 size-[520px] opacity-70" />
      <div aria-hidden className="glow-orange absolute -right-20 bottom-0 size-[380px] opacity-60" />
      <div className="container-page relative flex min-h-[calc(100dvh-72px)] items-center justify-center py-12">
        <GoogleSignInCard redirectTo={to ?? "/discover"} />
      </div>
    </section>
  );
}
