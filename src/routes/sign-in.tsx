import { createFileRoute, redirect } from "@tanstack/react-router";
import { PhoneSignInForm } from "@/components/auth/PhoneSignInForm";
import { getAuthState } from "@/lib/auth/auth.functions";

export const Route = createFileRoute("/sign-in")({
  beforeLoad: async () => {
    const state = await getAuthState();
    if (state.userId) {
      throw redirect({ to: state.onboardingComplete ? "/dashboard" : "/onboarding" });
    }
  },
  head: () => ({
    meta: [
      { title: "Log in to RaaVe" },
      { name: "description", content: "Log in or create your RaaVe account with your mobile number and a one-time SMS code." },
      { property: "og:title", content: "Log in to RaaVe" },
      { property: "og:description", content: "Log in or create your RaaVe account with your mobile number and a one-time SMS code." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  return (
    <section className="relative overflow-hidden bg-gradient-soft">
      <div aria-hidden className="bg-dots absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div aria-hidden className="glow-purple absolute -left-32 top-0 size-[520px] opacity-70" />
      <div aria-hidden className="glow-orange absolute -right-20 bottom-0 size-[380px] opacity-60" />
      <div className="container-page relative flex min-h-[calc(100dvh-72px)] items-center justify-center py-12">
        <PhoneSignInForm />
      </div>
    </section>
  );
}
