import { Link } from "@tanstack/react-router";
import { useAuth } from "@clerk/tanstack-react-start";
import { ArrowRight, Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/hooks/use-sign-out";
import { cn } from "@/lib/utils";

/** Menu buttons that follow the real Clerk session: Log in + Get Started, or Dashboard + Log out. */
export function AuthNavActions({ mobile = false }: { mobile?: boolean }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut, signingOut } = useSignOut();
  const size = mobile ? "xl" : "default";
  const primary = cn(mobile ? "w-full" : "h-11 px-6");
  const secondary = cn(mobile ? "w-full" : "h-11 px-5");

  if (isLoaded && isSignedIn) {
    return (
      <div className={cn("flex gap-2", mobile && "flex-col")}>
        <Button asChild variant="hero" size={size} className={primary}>
          <Link to="/dashboard">
            Dashboard <ArrowRight />
          </Link>
        </Button>
        <Button variant="soft" size={size} className={secondary} onClick={() => void signOut()} disabled={signingOut}>
          {signingOut ? <Loader2 className="animate-spin" /> : <LogOut />}
          {signingOut ? "Logging out…" : "Log out"}
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex gap-2", mobile && "flex-col-reverse")}>
      <Button asChild variant="soft" size={size} className={secondary}>
        <Link to="/sign-in" search={{}}>Log in</Link>
      </Button>
      <Button asChild variant="hero" size={size} className={primary}>
        <Link to="/get-started">
          Get Started <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
