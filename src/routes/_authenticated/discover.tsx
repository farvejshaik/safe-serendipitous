import { createFileRoute } from "@tanstack/react-router";
import { DiscoveryDeck } from "@/components/community/DiscoveryDeck";
import {
  MemberShell,
  MemberError,
  MemberPending,
  MemberNotFound,
} from "@/components/community/MemberShell";
import { feedQuery, profileQuery, memberHead } from "@/lib/community/queries";

export const Route = createFileRoute("/_authenticated/discover")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(feedQuery),
      context.queryClient.ensureQueryData(profileQuery),
    ]),
  head: () =>
    memberHead(
      "Discover your people",
      "Meet people nearby through the interests you genuinely share.",
    ),
  errorComponent: MemberError,
  pendingComponent: MemberPending,
  notFoundComponent: MemberNotFound,
  component: () => (
    <MemberShell>
      <DiscoveryDeck />
    </MemberShell>
  ),
});
