import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Heart, MessageCircle, UserRound, ShieldBan } from "lucide-react";
import {
  MemberShell,
  MemberError,
  MemberPending,
  MemberNotFound,
} from "@/components/community/MemberShell";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { matchesQuery, memberHead } from "@/lib/community/queries";
import { blockUser } from "@/lib/community/community.functions";

export const Route = createFileRoute("/_authenticated/matches")({
  loader: ({ context }) => context.queryClient.ensureQueryData(matchesQuery),
  head: () =>
    memberHead(
      "Your matches",
      "Your mutual connections on RaaVe. Every match starts with two likes.",
    ),
  errorComponent: MemberError,
  pendingComponent: MemberPending,
  notFoundComponent: MemberNotFound,
  component: MatchesPage,
});
function MatchesPage() {
  const { data: matches } = useSuspenseQuery(matchesQuery);
  const [target, setTarget] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const block = useServerFn(blockUser);
  const client = useQueryClient();
  async function confirm() {
    if (!target || busy) return;
    setBusy(true);
    setError(null);
    try {
      await block({ data: { target } });
      await client.invalidateQueries({ queryKey: ["raave"] });
    } catch {
      setError("We couldn’t block this member. Please try again.");
    } finally {
      setBusy(false);
      setTarget(null);
    }
  }
  return (
    <MemberShell>
      <h1 className="text-3xl font-extrabold">Your matches</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        A little mutual interest. A new possibility.
      </p>
      {error && (
        <p role="alert" className="mt-4 text-destructive">
          {error}
        </p>
      )}
      {!matches.length ? (
        <div className="flex min-h-[450px] flex-col items-center justify-center text-center">
          <span className="flex size-24 items-center justify-center rounded-full bg-secondary text-brand-magenta">
            <Heart className="size-10" />
          </span>
          <h2 className="mt-6 text-2xl font-bold">Your next connection is out there</h2>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            When you both like each other, you’ll find your match here.
          </p>
          <Button asChild variant="hero" className="mt-6">
            <Link to="/discover">Discover people</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => (
            <article key={m.id} className="overflow-hidden rounded-lg border border-border bg-card">
              <div className="aspect-square bg-secondary">
                {m.photoUrl ? (
                  <img src={m.photoUrl} alt={m.name} className="size-full object-cover" />
                ) : (
                  <UserRound className="m-auto size-20" />
                )}
              </div>
              <div className="p-5">
                <h2 className="text-xl font-bold">{m.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{m.city}</p>
                <div className="mt-4 flex gap-2">
                  <Button asChild variant="hero" className="flex-1">
                    <Link to="/messages">
                      <MessageCircle /> Messages
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Block member"
                    aria-label={`Block ${m.name}`}
                    onClick={() => setTarget(m.userId)}
                  >
                    <ShieldBan />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <AlertDialog
        open={Boolean(target)}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block this member?</AlertDialogTitle>
            <AlertDialogDescription>
              You won’t see each other in discovery, and your matched conversation will become
              unavailable.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={() => void confirm()}>
              {busy ? "Blocking…" : "Block member"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MemberShell>
  );
}
