import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProfileEditor } from "@/components/community/ProfileEditor";
import {
  MemberShell,
  MemberError,
  MemberPending,
  MemberNotFound,
} from "@/components/community/MemberShell";
import { profileQuery, memberHead } from "@/lib/community/queries";

export const Route = createFileRoute("/_authenticated/profile")({
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery),
  head: () =>
    memberHead(
      "Your profile",
      "Edit your RaaVe profile, interests and who you would like to meet.",
    ),
  errorComponent: MemberError,
  pendingComponent: MemberPending,
  notFoundComponent: MemberNotFound,
  component: ProfilePage,
});
function ProfilePage() {
  const { data } = useSuspenseQuery(profileQuery);
  return (
    <MemberShell>
      <ProfileEditor initial={data} editing />
    </MemberShell>
  );
}
