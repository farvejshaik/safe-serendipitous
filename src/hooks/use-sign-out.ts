import { useState } from "react";
import { useClerk } from "@clerk/tanstack-react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";

/** Signs the member out, drops cached private data and replaces history so Back can't reopen it. */
export function useSignOut() {
  const { signOut } = useClerk();
  const queryClient = useQueryClient();
  const router = useRouter();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      await signOut();
      await router.invalidate();
      await navigate({ to: "/", replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  return { signOut: handleSignOut, signingOut };
}
