import { Compass, HeartHandshake, MessagesSquare } from "lucide-react";
import { FeatureCard } from "./FeatureCard";
import { SectionHeading } from "./SectionHeading";

const CARDS = [
  {
    icon: Compass,
    title: "Discover",
    description: "Meet interesting people and explore connections beyond your existing circle.",
    accent: "cool" as const,
  },
  {
    icon: HeartHandshake,
    title: "Connect",
    description:
      "Start conversations and find common interests through simple, intuitive interactions.",
    accent: "secondary" as const,
  },
  {
    icon: MessagesSquare,
    title: "Converse",
    description: "Enjoy chat and voice interactions designed to make connecting feel natural.",
    accent: "warm" as const,
  },
];

export function IntroductionSection() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="container-page">
        <SectionHeading
          eyebrow="Introducing RaaVe"
          title={
            <>
              More than just another <span className="text-gradient">social app.</span>
            </>
          }
          description="RaaVe brings discovery and conversations together in one welcoming social experience. Find people with shared interests, start conversations, and build connections at your own pace."
        />
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {CARDS.map((c, i) => (
            <FeatureCard key={c.title} {...c} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
