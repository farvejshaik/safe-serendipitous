import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight, Compass, Loader2, LogOut, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMyProfile } from "@/lib/auth/auth.functions";
import { withNetworkRetry } from "@/lib/auth/retry";
import { useSignOut } from "@/hooks/use-sign-out";

const profileQuery = queryOptions({ queryKey: ["me"], queryFn: () => withNetworkRetry(() => getMyProfile()) });

export const Route = createFileRoute("/_authenticated/dashboard")({
  beforeLoad: ({ context }) => {
    if (!context.auth.onboardingComplete) throw redirect({ to: "/onboarding" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery),
  head: () => ({
    meta: [
      { title: "Your dashboard | RaaVe" },
      { name: "description", content: "Your RaaVe home: your profile, your interests and what's coming next." },
      { property: "og:title", content: "Your dashboard | RaaVe" },
      { property: "og:description", content: "Your RaaVe home: your profile, your interests and what's coming next." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

const NEXT_UP = [
  { icon: Compass, title: "Discover people", text: "Suggestions based on the interests you picked." },
  { icon: MessageCircle, title: "Conversations", text: "Chat and voice with the people you connect with." },
  { icon: ShieldCheck, title: "Safety controls", text: "Block, report and privacy settings in one place." },
];

function DashboardPage() {
  const { data: me } = useSuspenseQuery(profileQuery);
  const { signOut, signingOut } = useSignOut();

  return (
    <section className="relative overflow-hidden bg-gradient-soft">
      <div aria-hidden className="glow-purple absolute -left-32 top-0 size-[520px] opacity-60" />
      <div className="container-page relative py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-deep">Your RaaVe</p>
            <h1 className="mt-2 text-4xl font-extrabold text-foreground sm:text-5xl">
              Hi, <span className="text-gradient">{me.firstName || "there"}</span>
            </h1>
            {me.email && (
              <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="size-4" /> Signed in with Google as {me.email}
              </p>
            )}
          </div>
          <Button variant="soft" size="lg" onClick={() => void signOut()} disabled={signingOut}>
            {signingOut ? <Loader2 className="animate-spin" /> : <LogOut />}
            {signingOut ? "Logging out…" : "Log out"}
          </Button>
        </motion.div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="rounded-[28px] border border-border bg-card p-6 shadow-soft sm:p-8">
            <h2 className="text-lg font-bold text-foreground">Your interests</h2>
            <p className="mt-1 text-sm text-muted-foreground">We'll use these to suggest people for you.</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {me.interests.map((i) => (
                <li key={i} className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-brand-deep">
                  {i}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[28px] border border-border bg-card p-6 shadow-soft sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-foreground">Coming next</h2>
              <span className="rounded-full bg-accent px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-accent-foreground">
                In development
              </span>
            </div>
            <ul className="mt-5 grid gap-4 sm:grid-cols-3">
              {NEXT_UP.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl bg-surface-soft p-4">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-background text-brand-purple shadow-soft">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-3 font-bold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </li>
              ))}
            </ul>
            <Link
              to="/discover"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple underline-offset-4 hover:underline"
            >
              Preview the discovery experience <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
