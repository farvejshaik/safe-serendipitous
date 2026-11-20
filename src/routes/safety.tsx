import { createFileRoute } from "@tanstack/react-router";
import { Info, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { PageHero } from "@/components/landing/PageHero";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { SafetyGrid } from "@/components/landing/SafetyGrid";
import { FinalCTASection } from "@/components/landing/FinalCTASection";
import { Reveal } from "@/components/motion/Reveal";

const TITLE = "Safety at RaaVe";
const DESC =
  "RaaVe is being designed safety-first — with planned contact protection, privacy controls, AI-assisted moderation and reporting tools.";

export const Route = createFileRoute("/safety")({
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
  component: SafetyPage,
});

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Safety from day one",
    text: "Safety isn't an add-on. It's being considered in every part of the product as we build it.",
  },
  {
    icon: UserCheck,
    title: "You stay in control",
    text: "People should decide who they talk to, what they share and when a conversation ends.",
  },
  {
    icon: Sparkles,
    title: "Welcoming by design",
    text: "Kind, respectful spaces make conversations better for everyone — that's the goal.",
  },
];

function SafetyPage() {
  return (
    <>
      <PageHero
        eyebrow="Safety-first vision"
        title={
          <>
            Your connections. Your comfort. <span className="text-gradient">Your safety.</span>
          </>
        }
        description="Social experiences should feel welcoming. RaaVe is being designed with safety-focused features to help people connect with greater confidence."
      />

      <section className="py-24 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow="What we're building"
            title="Safety features in development."
            description="These capabilities are planned for RaaVe and are being designed and built as part of the product."
          />
          <div className="mt-16">
            <SafetyGrid />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-surface-dark py-24 sm:py-32">
        <div aria-hidden className="glow-purple absolute -left-24 top-0 size-[460px] opacity-70" />
        <div aria-hidden className="glow-pink absolute -right-24 bottom-0 size-[420px] opacity-60" />
        <div className="container-page relative">
          <SectionHeading tone="dark" eyebrow="Our principles" title="What guides every decision." />
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {PRINCIPLES.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.08} className="rounded-3xl border border-on-dark/10 bg-on-dark/5 p-7">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-secondary text-primary-foreground">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-6 text-xl font-bold text-on-dark">{title}</h3>
                <p className="mt-2 leading-relaxed text-on-dark-muted">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-page">
          <Reveal className="mx-auto flex max-w-3xl gap-4 rounded-3xl border border-border bg-surface-purple p-6 sm:p-8">
            <Info className="mt-0.5 size-6 shrink-0 text-brand-purple" />
            <div>
              <h2 className="text-lg font-bold text-foreground">A note on transparency</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                RaaVe is in early development. The safety features described here are planned
                product capabilities, not finished systems. No platform can promise complete
                safety, but we're committed to building thoughtful tools that help people connect
                with more confidence.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <FinalCTASection
        title="Connect with greater confidence."
        description="Be part of a social experience that's being built with comfort and safety at its heart."
      />
    </>
  );
}
