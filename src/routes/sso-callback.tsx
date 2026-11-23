import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { HandleSSOCallback } from "@clerk/tanstack-react-start";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/sso-callback")({
  head: () => ({
    meta: [
      { title: "Signing you in | RaaVe" },
      { name: "description", content: "Finishing your Google sign-in to RaaVe." },
      { property: "og:title", content: "Signing you in | RaaVe" },
      { property: "og:description", content: "Finishing your Google sign-in to RaaVe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SSOCallbackPage,
});

function SSOCallbackPage() {
  const navigate = useNavigate();
  const go = (to: string) => {
    if (to.startsWith("http")) window.location.href = to;
    else void navigate({ to });
  };

  return (
    <section className="flex min-h-[calc(100dvh-72px)] flex-col items-center justify-center gap-3 bg-gradient-soft">
      <Loader2 className="size-8 animate-spin text-brand-purple" />
      <p className="text-sm font-medium text-muted-foreground">Signing you in…</p>
      <HandleSSOCallback
        navigateToApp={({ decorateUrl }) => go(decorateUrl("/dashboard"))}
        navigateToSignIn={() => go("/sign-in")}
        navigateToSignUp={() => go("/sign-in")}
      />
    </section>
  );
}
