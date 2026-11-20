import type { ReactNode } from "react";
import { SectionHeading } from "./SectionHeading";

/** Top banner for inner pages. */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-soft pb-16 pt-16 sm:pb-24 sm:pt-24">
      <div aria-hidden className="bg-dots absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div aria-hidden className="glow-purple absolute -top-24 left-1/2 size-[520px] -translate-x-1/2 opacity-60" />
      <div className="container-page relative">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} description={description} />
        {children}
      </div>
    </section>
  );
}
