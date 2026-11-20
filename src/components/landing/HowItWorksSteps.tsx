import { motion } from "framer-motion";
import { Compass, HeartHandshake, MessagesSquare, UserRoundPlus, type LucideIcon } from "lucide-react";

export type Step = { n: string; title: string; text: string; icon: LucideIcon };

export const STEPS: Step[] = [
  { n: "01", title: "Join RaaVe", text: "Create your profile and tell us a little about yourself.", icon: UserRoundPlus },
  { n: "02", title: "Discover", text: "Explore people and interests.", icon: Compass },
  { n: "03", title: "Connect", text: "Find someone you'd like to talk to.", icon: HeartHandshake },
  { n: "04", title: "Converse", text: "Start chatting and enjoy meaningful interactions.", icon: MessagesSquare },
];

/** Horizontal steps on desktop, vertical timeline on mobile. */
export function HowItWorksSteps() {
  return (
    <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-6">
      {/* desktop connector */}
      <div
        aria-hidden
        className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-0.5 bg-gradient-primary opacity-30 lg:block"
      />
      {/* mobile connector */}
      <div
        aria-hidden
        className="absolute bottom-8 left-8 top-8 w-0.5 bg-gradient-primary opacity-30 lg:hidden"
      />
      {STEPS.map((s, i) => (
        <motion.li
          key={s.n}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.55, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex gap-5 lg:flex-col lg:items-center lg:text-center"
        >
          <span className="relative z-10 inline-flex size-16 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-brand-purple shadow-card">
            <s.icon className="size-7" />
            <span className="absolute -right-2 -top-2 inline-flex size-7 items-center justify-center rounded-full bg-gradient-primary text-[0.7rem] font-extrabold text-primary-foreground">
              {s.n}
            </span>
          </span>
          <div className="pt-1 lg:pt-4">
            <h3 className="text-xl font-bold text-foreground">{s.title}</h3>
            <p className="mt-2 max-w-[16rem] leading-relaxed text-muted-foreground lg:mx-auto">{s.text}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
