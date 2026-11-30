import { getToken } from "@clerk/tanstack-react-start";
import { createMiddleware } from "@tanstack/react-start";

/** Carry Clerk identity on RPCs even when an embedded browser blocks session cookies. */
export const attachClerkAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  // Client middleware also participates in SSR loader calls. Those use the request's cookies.
  if (typeof window === "undefined") return next({ headers: {} });
  // Wait for Clerk to initialize; never send an unauthenticated fallback if token retrieval fails.
  const token = await getToken();
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});
