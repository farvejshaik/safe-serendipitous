import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { NAV_LINKS } from "@/lib/site";

const COMING_SOON = ["About Us", "Privacy Policy", "Terms of Service", "Contact Us"];
const SOCIALS = ["Instagram", "X", "LinkedIn", "YouTube"];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-soft">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo className="h-14" />
          <p className="mt-5 max-w-sm leading-relaxed text-muted-foreground">
            RaaVe is a social discovery and conversation platform for meeting new people and
            starting real conversations — built with safety in mind from day one.
          </p>
          <p className="mt-4 text-sm font-semibold text-brand-deep">Come. Connect. Converse.</p>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Product</h3>
          <ul className="mt-4 space-y-3">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/get-started"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                Get Started
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Company</h3>
          <ul className="mt-4 space-y-3">
            {COMING_SOON.map((label) => (
              <li key={label} className="flex items-center gap-2 text-muted-foreground">
                {label}
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-brand-deep">
                  Soon
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Follow along</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {SOCIALS.map((s) => (
              <li
                key={s}
                className="rounded-full border border-border bg-background px-3.5 py-1.5 text-sm text-muted-foreground"
              >
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-text-subtle">Social channels launching soon.</p>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-sm text-muted-foreground sm:flex-row">
          <p>© 2026 RaaVe. All rights reserved.</p>
          <p className="text-text-subtle">Product previews shown are concepts in development.</p>
        </div>
      </div>
    </footer>
  );
}
