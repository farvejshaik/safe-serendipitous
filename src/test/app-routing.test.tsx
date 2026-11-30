import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("Member pages", () => {
  it("has dashboard, onboarding and sign-in pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/dashboard").at(-1)?.routeId).toBe("/_authenticated/dashboard");
    expect(router.matchRoutes("/onboarding").at(-1)?.routeId).toBe("/_authenticated/onboarding");
    expect(router.matchRoutes("/sign-in").at(-1)?.routeId).toBe("/sign-in");
    for (const path of ["discover", "matches", "messages", "profile"]) {
      expect(router.matchRoutes(`/${path}`).at(-1)?.routeId).toBe(`/_authenticated/${path}`);
    }
  });
});
