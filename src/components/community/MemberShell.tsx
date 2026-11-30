import type { ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Compass, Heart, MessageCircle, UserRound, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const LINKS = [
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/matches", label: "Matches", icon: Heart },
  { to: "/messages", label: "Messages", icon: MessageCircle },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

export function MemberShell({ children }: { children: ReactNode }) {
  return (
    <section className="min-h-[calc(100dvh-72px)] bg-surface-soft">
      <nav
        aria-label="Member"
        className="sticky top-[72px] z-20 border-b border-border bg-background/95 backdrop-blur"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-4 gap-1 px-3 py-3">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <Button
              key={to}
              asChild
              variant="ghost"
              className="h-auto min-h-12 rounded-lg px-1 py-2 text-muted-foreground"
            >
              <Link
                to={to}
                activeProps={{ className: "bg-secondary text-brand-purple" }}
                className="flex-col gap-1 sm:flex-row sm:gap-2"
              >
                <Icon />
                <span className="text-xs sm:text-sm">{label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </nav>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">{children}</div>
    </section>
  );
}

export function MemberPending() {
  return (
    <div
      role="status"
      className="flex min-h-[60vh] items-center justify-center gap-3 text-muted-foreground"
    >
      <Loader2 className="size-5 animate-spin" /> Loading your RaaVe…
    </div>
  );
}
export function MemberError() {
  const router = useRouter();
  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-5 text-center"
    >
      <h1 className="text-2xl font-bold">We couldn’t load this page</h1>
      <p className="mt-3 text-muted-foreground">Check your connection and try again.</p>
      <Button className="mt-6" onClick={() => void router.invalidate()}>
        <RefreshCw /> Try again
      </Button>
    </div>
  );
}
export function MemberNotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold">This page isn’t available</h1>
      <Button asChild className="mt-5">
        <Link to="/discover">Back to Discover</Link>
      </Button>
    </div>
  );
}
