import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Clock, Compass, Heart, MessageCircle, Sparkles, Users, X } from "lucide-react";
import { PageHero } from "@/components/landing/PageHero";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { FeatureCard } from "@/components/landing/FeatureCard";
import { FinalCTASection } from "@/components/landing/FinalCTASection";
import { AVATARS } from "@/components/landing/avatars";
import { Reveal } from "@/components/motion/Reveal";

const TITLE = "Discover new people on RaaVe";
const DESC =
  "See how RaaVe helps you meet interesting people beyond your everyday circle — through shared interests, friendly profiles and conversations at your own pace.";

export const Route = createFileRoute("/discover")({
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
  component: DiscoverPage,
});

const INTERESTS = [
  "Indie music", "Travel", "Gaming", "Cooking", "Books", "Fitness", "Photography",
  "Movies", "Startups", "Art", "Football", "Languages", "Podcasts", "Hiking",
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "Interest-led discovery",
    description: "Find people through the things you already love, so every hello has a natural starting point.",
    accent: "cool" as const,
  },
  {
    icon: Users,
    title: "Profiles that feel human",
    description: "Simple, expressive profiles that show who someone is — not just how they look.",
    accent: "secondary" as const,
  },
  {
    icon: Clock,
    title: "At your own pace",
    description: "Browse, connect and start conversations when it feels right. No pressure, no rush.",
    accent: "warm" as const,
  },
];

const PROFILES = [
  { ...AVATARS.yuna, age: 23, tags: ["Photography", "Cafés"], rotate: -7, x: "-18%" },
  { ...AVATARS.diego, age: 27, tags: ["Hiking", "Podcasts"], rotate: 7, x: "18%" },
];

function DiscoverPage() {
  return (
    <>
      <PageHero
        eyebrow="Discover"
        title={
          <>
            Meet people <span className="text-gradient">beyond your circle.</span>
          </>
        }
        description="Discovery on RaaVe is about curiosity, not endless scrolling. Explore people who share your interests and find someone you'd genuinely enjoy talking to."
      >
        {/* discovery deck mockup */}
        <div className="relative mx-auto mt-16 h-[460px] max-w-md sm:h-[500px]">
          {PROFILES.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, rotate: 0, x: 0 }}
              animate={{ opacity: 1, rotate: p.rotate, x: p.x }}
              transition={{ duration: 0.9, delay: 0.3 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-1/2 top-4 w-[62%] -translate-x-1/2 overflow-hidden rounded-[28px] border border-border bg-card shadow-card sm:w-[58%]"
            >
              <img src={p.src} alt="" width={320} height={320} className="aspect-square w-full object-cover" />
              <div className="p-4">
                <p className="font-bold text-foreground">{p.name}, {p.age}</p>
                <p className="text-xs text-muted-foreground">{p.tags.join(" · ")}</p>
              </div>
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-1/2 top-0 z-10 w-[70%] -translate-x-1/2 sm:w-[64%]"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="overflow-hidden rounded-[30px] border border-border bg-card shadow-float"
            >
              <img
                src={AVATARS.marcus.src}
                alt="Illustrated discovery profile preview"
                width={320}
                height={320}
                className="aspect-[1/0.95] w-full object-cover"
              />
              <div className="p-5">
                <p className="text-lg font-extrabold text-foreground">{AVATARS.marcus.name}, 26</p>
                <p className="mt-1 text-sm text-muted-foreground">"Looking for people to swap street-food spots with."</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["Football", "Street food", "Cooking"].map((t) => (
                    <span key={t} className="rounded-full bg-secondary px-2.5 py-1 text-[0.7rem] font-semibold text-brand-deep">{t}</span>
                  ))}
                </div>
              </div>
            </motion.div>
            <div className="mt-5 flex items-center justify-center gap-4">
              <span className="inline-flex size-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-soft"><X className="size-5" /></span>
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow"><MessageCircle className="size-6" /></span>
              <span className="inline-flex size-12 items-center justify-center rounded-full border border-border bg-card text-brand-pink shadow-soft"><Heart className="size-5 fill-current" /></span>
            </div>
          </motion.div>
        </div>
        <p className="mt-6 text-center text-xs text-text-subtle">Illustrative product preview</p>
      </PageHero>

      <section className="py-24 sm:py-32">
        <div className="container-page">
          <SectionHeading
            eyebrow="The discovery experience"
            title="Discovery designed around real connection."
            description="Every part of discovery is built to help you find people you'll actually want to talk to."
          />
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {FEATURES.map((f, i) => (
              <FeatureCard key={f.title} {...f} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-gradient-tint py-24 sm:py-28">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <SectionHeading
            align="left"
            eyebrow="Shared interests"
            title={
              <>
                Start with what you <span className="text-gradient">have in common.</span>
              </>
            }
            description="Pick the topics that make you light up. RaaVe uses them to suggest people who share your vibe — the easiest way to break the ice."
          />
          <Reveal className="flex flex-wrap gap-3">
            {INTERESTS.map((t, i) => (
              <motion.span
                key={t}
                initial={{ opacity: 0, scale: 0.85 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ y: -3 }}
                className={
                  i % 5 === 0
                    ? "rounded-full bg-gradient-secondary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-glow"
                    : "rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground shadow-soft"
                }
              >
                {t}
              </motion.span>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="py-24 sm:py-28">
        <div className="container-page grid gap-6 md:grid-cols-3">
          {[
            { icon: Compass, t: "Explore", d: "Browse people and interests that catch your eye." },
            { icon: Heart, t: "Show interest", d: "Let someone know you'd like to connect." },
            { icon: MessageCircle, t: "Say hello", d: "Open a conversation when you're both ready." },
          ].map(({ icon: Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 0.08} className="flex gap-4 rounded-3xl border border-border bg-surface-soft p-6">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-background text-brand-purple shadow-soft">
                <Icon className="size-5" />
              </span>
              <div>
                <h3 className="font-bold text-foreground">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <FinalCTASection />
    </>
  );
}
