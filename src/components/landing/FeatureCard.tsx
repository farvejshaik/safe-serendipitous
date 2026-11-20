import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type FeatureCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  badge?: string;
  accent?: "cool" | "warm" | "primary" | "secondary";
  index?: number;
  className?: string;
};

const accentClass = {
  cool: "bg-gradient-cool",
  warm: "bg-gradient-warm",
  primary: "bg-gradient-primary",
  secondary: "bg-gradient-secondary",
} as const;

export function FeatureCard({
  icon: Icon,
  title,
  description,
  badge,
  accent = "primary",
  index = 0,
  className,
}: FeatureCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card",
        className,
      )}
    >
      <div
        aria-hidden
        className="glow-pink pointer-events-none absolute -right-16 -top-16 size-48 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="relative flex items-start justify-between gap-4">
        <span
          className={cn(
            "inline-flex size-12 items-center justify-center rounded-2xl text-primary-foreground shadow-soft",
            accentClass[accent],
          )}
        >
          <Icon className="size-6" strokeWidth={2.2} />
        </span>
        {badge && (
          <span className="rounded-full bg-accent px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-accent-foreground">
            {badge}
          </span>
        )}
      </div>
      <h3 className="relative mt-6 text-xl font-bold text-foreground">{title}</h3>
      <p className="relative mt-2.5 leading-relaxed text-muted-foreground">{description}</p>
    </motion.article>
  );
}
