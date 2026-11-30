import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { clerkMiddleware } from "@clerk/tanstack-react-start/server";

import { renderErrorPage } from "./lib/error-page";
import { attachClerkAuth } from "@/lib/auth/session-middleware";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// Clerk owns authentication. Do not restore the Cloud Auth attacher: it reads an unrelated
// session and cannot authenticate these Clerk-protected functions. Server auth() verifies
// the bearer sent here; client sendContext is never trusted as identity.
export const startInstance = createStart(() => ({
  functionMiddleware: [attachClerkAuth],
  // clerkMiddleware verifies the Clerk session on every request so auth() works in server functions.
  requestMiddleware: [errorMiddleware, csrfMiddleware, clerkMiddleware()],
}));
