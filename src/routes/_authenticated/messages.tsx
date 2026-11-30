import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MessageCircle, Heart, UserRound } from "lucide-react";
import {
  MemberShell,
  MemberError,
  MemberPending,
  MemberNotFound,
} from "@/components/community/MemberShell";
import { Button } from "@/components/ui/button";
import { matchesQuery, memberHead } from "@/lib/community/queries";

export const Route = createFileRoute("/_authenticated/messages")({
  loader: ({ context }) => context.queryClient.ensureQueryData(matchesQuery),
  head: () => memberHead("Your messages", "Your matched conversations on RaaVe."),
  errorComponent: MemberError,
  pendingComponent: MemberPending,
  notFoundComponent: MemberNotFound,
  component: MessagesPage,
});
function MessagesPage() {
  const { data: matches } = useSuspenseQuery(matchesQuery);
  const conversations = matches.filter((m) => m.conversationId);
  return (
    <MemberShell>
      <h1 className="text-3xl font-extrabold">Messages</h1>
      {conversations.length > 0 && (
        <div className="mt-7 divide-y divide-border border-y border-border">
          {conversations.map((m) => (
            <div key={m.conversationId} className="flex items-center gap-4 py-4">
              <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
                {m.photoUrl ? (
                  <img src={m.photoUrl} alt={m.name} className="size-full object-cover" />
                ) : (
                  <UserRound className="text-brand-purple" />
                )}
              </div>
              <div>
                <h2 className="font-bold">{m.name}</h2>
                <p className="mt-1 text-xs text-muted-foreground">You matched · No messages yet</p>
              </div>
              <Heart className="ml-auto size-5 text-brand-magenta" />
            </div>
          ))}
        </div>
      )}
      <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-secondary text-brand-purple">
          <MessageCircle className="size-9" />
        </span>
        <h2 className="mt-6 text-2xl font-bold">
          {conversations.length
            ? "Your conversations are ready"
            : "A good conversation starts with a match"}
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {conversations.length
            ? "Messaging is coming soon. Your mutual matches are saved here until then."
            : "Find someone who shares your interests. When you both like each other, your conversation will appear here."}
        </p>
        <Button asChild variant="hero" className="mt-6">
          <Link to="/discover">Keep discovering</Link>
        </Button>
      </div>
    </MemberShell>
  );
}
