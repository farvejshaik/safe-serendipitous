import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock, MessageCircle, Sparkles, UserRoundPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { AVATARS } from "@/components/landing/avatars";
import { Reveal } from "@/components/motion/Reveal";

const TITLE = "Get started with RaaVe";
const DESC =
  "Join RaaVe with your mobile number. Verify with a one-time SMS code, add your name, pick your interests and you're in.";

export const Route = createFileRoute("/get-started")({
  head: () => ({
    meta: [
      { title: `${TITLE} | RaaVe` },
      { name: "description", content: DESC },
      { property: "og:title", content: `${TITLE} | RaaVe` },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GetStartedPage,
});

const ONBOARDING = [
  {
    icon: UserRoundPlus,
    title: "Create your profile",
    text: "Add a photo, your name and a short intro that sounds like you.",
  },
  {
    icon: Sparkles,
    title: "Pick your interests",
    text: "Choose the topics you love so RaaVe can suggest people who share them.",
  },
  {
    icon: MessageCircle,
    title: "Say your first hello",
    text: "Discover someone interesting and start a conversation at your own pace.",
  },
];

function GetStartedPage() {
  return (
    <section className="relative overflow-hidden bg-gradient-soft">
      <div aria-hidden className="bg-dots absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div aria-hidden className="glow-purple absolute -left-32 top-10 size-[520px] opacity-70" />
      <div aria-hidden className="glow-pink absolute -right-24 bottom-0 size-[480px] opacity-60" />

      <div className="container-page relative grid items-center gap-16 py-16 sm:py-24 lg:grid-cols-[1.05fr_1fr]">
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-deep shadow-soft">
            <Clock className="size-3.5" /> Early access is open
          </span>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-balance text-4xl font-extrabold leading-[1.05] text-foreground sm:text-5xl lg:text-6xl"
          >
            Your RaaVe journey <span className="text-gradient">starts here.</span>
          </motion.h1>
          <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
            Sign up with your Indian mobile number — no passwords. Verify with a one-time SMS
            code, tell us your name and interests, and your profile is ready in a minute.
          </p>

          <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <Button asChild variant="hero" size="xl">
              <Link to="/sign-in" search={{}}>
                Create your profile <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="soft" size="xl">
              <Link to="/discover">
                Explore RaaVe <ArrowRight />
              </Link>
            </Button>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            Curious about the journey?{" "}
            <Link to="/how-it-works" className="font-semibold text-brand-purple underline-offset-4 hover:underline">
              See how it works
            </Link>{" "}
            or read about our{" "}
            <Link to="/safety" className="font-semibold text-brand-purple underline-offset-4 hover:underline">
              safety-first vision
            </Link>
            .
          </p>
        </div>

        {/* onboarding preview card */}
        <Reveal className="mx-auto w-full max-w-md">
          <div className="rounded-[36px] border border-border bg-card p-6 shadow-float sm:p-8">
            <div className="flex items-center justify-between">
              <Logo asImage className="h-10" />
              <span className="rounded-full bg-accent px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-accent-foreground">
                Preview
              </span>
            </div>
            <div className="mt-6 flex items-center gap-1.5" aria-hidden>
              <span className="h-1.5 flex-1 rounded-full bg-gradient-primary" />
              <span className="h-1.5 flex-1 rounded-full bg-secondary" />
              <span className="h-1.5 flex-1 rounded-full bg-secondary" />
            </div>

            <ol className="mt-7 space-y-5">
              {ONBOARDING.map(({ icon: Icon, title, text }, i) => (
                <motion.li
                  key={title}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.12, duration: 0.5 }}
                  className="flex gap-4"
                >
                  <span
                    className={
                      "inline-flex size-11 shrink-0 items-center justify-center rounded-2xl " +
                      (i === 0
                        ? "bg-gradient-primary text-primary-foreground shadow-glow"
                        : "bg-secondary text-brand-deep")
                    }
                  >
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-text-subtle">Step {i + 1}</p>
                    <h2 className="font-bold text-foreground">{title}</h2>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </motion.li>
              ))}
            </ol>

            <div className="mt-8 flex items-center gap-3 rounded-2xl bg-surface-soft p-4">
              <span className="flex -space-x-2">
                {Object.values(AVATARS).map((a) => (
                  <img key={a.name} src={a.src} alt="" width={32} height={32} className="size-8 rounded-full border-2 border-card object-cover" />
                ))}
              </span>
              <p className="text-sm text-muted-foreground">
                <Check className="mr-1 inline size-4 text-brand-purple" />
                Takes just a few minutes
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
