import { Compass, MessagesSquare, Mic, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

const VALUES = [
  { icon: Compass, label: "Discover New People" },
  { icon: MessagesSquare, label: "Real Conversations" },
  { icon: Mic, label: "Voice-First Connections" },
  { icon: ShieldCheck, label: "Safety-Focused Experience" },
];

export function ValueStrip() {
  return (
    <section aria-label="What RaaVe offers" className="border-y border-border bg-background">
      <div className="container-page">
        <ul className="grid grid-cols-2 divide-border lg:grid-cols-4 lg:divide-x">
          {VALUES.map(({ icon: Icon, label }, i) => (
            <li key={label}>
              <Reveal delay={i * 0.06} y={12} className="flex items-center gap-3 px-2 py-6 sm:px-6 lg:justify-center">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-tint text-brand-purple">
                  <Icon className="size-5" />
                </span>
                <span className="text-sm font-bold text-foreground sm:text-base">{label}</span>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
