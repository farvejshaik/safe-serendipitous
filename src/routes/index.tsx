import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { HeroSection } from "@/components/landing/HeroSection";
import { ValueStrip } from "@/components/landing/ValueStrip";
import { IntroductionSection } from "@/components/landing/IntroductionSection";
import { HowItWorksSteps } from "@/components/landing/HowItWorksSteps";
import { VoiceExperienceSection } from "@/components/landing/VoiceExperienceSection";
import { SafetyGrid } from "@/components/landing/SafetyGrid";
import { FinalCTASection } from "@/components/landing/FinalCTASection";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RaaVe – Meet New People. Start Real Conversations." },
      {
        name: "description",
        content:
          "Discover new people, build meaningful connections, and enjoy conversations with RaaVe.",
      },
      { property: "og:title", content: "RaaVe – Meet New People. Start Real Conversations." },
      {
        property: "og:description",
        content:
          "Discover new people, build meaningful connections, and enjoy conversations with RaaVe.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <HeroSection />
      <ValueStrip />
      <IntroductionSection />

      <section className="bg-gradient-tint py-24 sm:py-32">
        <div className="container-page">
          <SectionHeading
            eyebrow="How it works"
            title={
              <>
                Your next conversation is only <span className="text-gradient">a few steps away.</span>
              </>
            }
          />
          <div className="mt-16">
            <HowItWorksSteps />
          </div>
          <div className="mt-14 flex justify-center">
            <Button asChild variant="soft" size="lg">
              <Link to="/how-it-works">
                See the full journey <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <VoiceExperienceSection />

      <section className="py-24 sm:py-32">
        <div className="container-page">
          <SectionHeading
            eyebrow="Safety & trust"
            title={
              <>
                Your connections. Your comfort. <span className="text-gradient">Your safety.</span>
              </>
            }
            description="Social experiences should feel welcoming. RaaVe is being designed with safety-focused features to help people connect with greater confidence."
          />
          <div className="mt-16">
            <SafetyGrid />
          </div>
          <div className="mt-12 flex justify-center">
            <Button asChild variant="soft" size="lg">
              <Link to="/safety">
                Our safety-first vision <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <FinalCTASection />
    </>
  );
}
