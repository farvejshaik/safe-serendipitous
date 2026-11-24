import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getAuthState } from "@/lib/auth/auth.functions";
import { withNetworkRetry } from "@/lib/auth/retry";

/**
 * Gate for member-only pages. The session is verified on the server (Clerk) before any child
 * page loads; server functions behind these pages re-check it themselves.
 */
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    const auth = await withNetworkRetry(() => getAuthState());
    if (!auth.userId) {
      const back = location.pathname === "/onboarding" ? "/onboarding" : "/dashboard";
      throw redirect({ to: "/sign-in", search: { redirect: back } });
    }
    return { auth };
  },
  component: () => <Outlet />,
});
