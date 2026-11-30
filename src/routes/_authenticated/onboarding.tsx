import { createFileRoute, redirect } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProfileEditor } from "@/components/community/ProfileEditor";
import { MemberError, MemberPending, MemberNotFound } from "@/components/community/MemberShell";
import { profileQuery, memberHead } from "@/lib/community/queries";

export const Route = createFileRoute("/_authenticated/onboarding")({
  beforeLoad: ({ context }) => {
    if (context.auth.onboardingComplete) throw redirect({ to: "/discover" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery),
  head: () =>
    memberHead(
      "Set up your profile",
      "Add your identity, discovery preferences, interests and personal profile to RaaVe.",
    ),
  errorComponent: MemberError,
  pendingComponent: MemberPending,
  notFoundComponent: MemberNotFound,
  component: OnboardingPage,
});
function OnboardingPage() {
  const { data } = useSuspenseQuery(profileQuery);
  return (
    <section className="min-h-[calc(100dvh-72px)] bg-surface-soft px-5 py-8 sm:py-12">
      <ProfileEditor initial={data} />
    </section>
  );
}
