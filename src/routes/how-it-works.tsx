import { createFileRoute } from "@tanstack/react-router";
import { Check, Hand, MessageCircle, SlidersHorizontal, Timer } from "lucide-react";
import { PageHero } from "@/components/landing/PageHero";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { HowItWorksSteps, STEPS } from "@/components/landing/HowItWorksSteps";
import { FinalCTASection } from "@/components/landing/FinalCTASection";
import { FeatureCard } from "@/components/landing/FeatureCard";
import { AVATARS } from "@/components/landing/avatars";
import { Reveal } from "@/components/motion/Reveal";

const TITLE = "How RaaVe works";
const DESC =
  "From creating your profile to your first conversation — see the simple four-step journey to meeting new people on RaaVe.";

export const Route = createFileRoute("/how-it-works")({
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
  component: HowItWorksPage,
});

const DETAILS: Record<string, string[]> = {
  "01": ["Add a photo and a short intro", "Choose a few interests", "Set your comfort preferences"],
  "02": ["Browse people by shared interests", "See profiles that feel human", "Take your time — no pressure"],
  "03": ["Show interest in someone", "Get a gentle nudge when it's mutual", "Decide when you're ready to talk"],
  "04": ["Start with a friendly chat", "Move to voice when it feels right", "Keep the conversations you enjoy"],
};

function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title={
          <>
            Your next conversation is only <span className="text-gradient">a few steps away.</span>
          </>
        }
        description="RaaVe keeps the journey simple — join, discover, connect and converse. Here's what each step will look like."
      >
        <div className="mt-20">
          <HowItWorksSteps />
        </div>
      </PageHero>

      <section className="py-24 sm:py-32">
        <div className="container-page space-y-6">
          {STEPS.map((s, i) => (
            <Reveal
              key={s.n}
              delay={0.04}
              className="grid items-center gap-8 rounded-[32px] border border-border bg-card p-7 shadow-soft sm:p-10 md:grid-cols-[auto_1fr_1fr]"
            >
              <span className="text-gradient text-6xl font-extrabold leading-none sm:text-7xl">{s.n}</span>
              <div>
                <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">{s.title}</h2>
                <p className="mt-2 text-muted-foreground">{s.text}</p>
              </div>
              <ul className="space-y-3">
                {(DETAILS[s.n] ?? []).map((d) => (
                  <li key={d} className="flex items-start gap-3 text-foreground">
                    <span
                      className={
                        "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-primary-foreground " +
                        (i % 2 === 0 ? "bg-gradient-cool" : "bg-gradient-warm")
                      }
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className="text-sm sm:text-base">{d}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-gradient-tint py-24 sm:py-32">
        <div className="container-page grid items-center gap-14 lg:grid-cols-2">
          <SectionHeading
            align="left"
            eyebrow="A first hello"
            title={
              <>
                Conversations that start <span className="text-gradient">naturally.</span>
              </>
            }
            description="Shared interests give every conversation an easy opening line, so saying hello never feels awkward."
          />
          <Reveal className="mx-auto w-full max-w-md rounded-[32px] border border-border bg-card p-5 shadow-float sm:p-6">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <img src={AVATARS.yuna.src} alt="" width={44} height={44} loading="lazy" className="size-11 rounded-full object-cover" />
              <div>
                <p className="font-bold text-foreground">{AVATARS.yuna.name}</p>
                <p className="text-xs text-muted-foreground">You both like Photography</p>
              </div>
            </div>
            <div className="space-y-3 py-5 text-sm">
              <p className="w-fit max-w-[80%] rounded-2xl rounded-bl-md bg-secondary px-4 py-2.5 text-foreground">
                Hi! Saw you're into film cameras too 📷
              </p>
              <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-gradient-secondary px-4 py-2.5 text-primary-foreground">
                Yes! Just picked up an old Pentax. Any tips?
              </p>
              <p className="w-fit max-w-[80%] rounded-2xl rounded-bl-md bg-secondary px-4 py-2.5 text-foreground">
                So many — want to hop on a quick voice chat?
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border bg-surface-soft p-1.5 pl-4">
              <span className="flex-1 text-sm text-text-subtle">Write a message…</span>
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground">
                <MessageCircle className="size-4" />
              </span>
            </div>
            <p className="mt-3 text-center text-[0.7rem] text-text-subtle">Illustrative product preview</p>
          </Reveal>
        </div>
      </section>

      <section className="py-24 sm:py-32">
        <div className="container-page">
          <SectionHeading eyebrow="Built around you" title="You're in control at every step." />
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            <FeatureCard index={0} icon={Timer} accent="cool" title="Your pace" description="Connect when it feels right. There's no clock and no pressure to reply instantly." />
            <FeatureCard index={1} icon={SlidersHorizontal} accent="secondary" title="Your preferences" description="Planned settings to shape who can find you and how they can reach you." />
            <FeatureCard index={2} icon={Hand} accent="warm" title="Your comfort" description="Leave any conversation whenever you want, with reporting tools close at hand." />
          </div>
        </div>
      </section>

      <FinalCTASection />
    </>
  );
}
