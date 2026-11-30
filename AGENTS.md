<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Auth is Clerk (`@clerk/tanstack-react-start`), Google sign-in only (custom button → `/sso-callback`); no Supabase auth. Why: user's chosen identity provider; a future NestJS backend verifies Clerk session tokens.
- Member-only pages live under `src/routes/_authenticated/`, whose `beforeLoad` checks the Clerk session on the server via `getAuthState`; every server function re-checks `auth()` itself. Why: route guards don't protect server-function endpoints.
- Server-function client middleware waits for Clerk and attaches its session bearer; do not register Cloud Auth's bearer attacher. Why: embedded previews may block cookies, and only Clerk tokens authenticate member requests.
- Profiles, preferences and onboarding completion live in PostgreSQL, not Clerk metadata. Why: discovery and matching require transactional relational data.
- Clerk-authenticated server functions verify identity before loading the service client, scope every operation by that identity, and return narrow DTOs; tables deny all browser access. Why: Clerk owns auth, and no Cloud Auth session or role is used.
- Matching and profile completion use database transactions; pair advisory locks serialize swipes and blocks. Why: concurrent likes must create exactly one match and conversation.
- Predefined portraits use stable per-member identifiers in user_photos, resolved through a generated asset catalog; database advisory locks assign once and retain photos on gender changes. Legacy uploads remain private signed reads; new uploads are disabled. Why: shared fictional avatars are public media, not personal uploaded photographs.
- Swipe feedback uses shared Framer Motion effects, respects reduced motion, and waits for a successful swipe response; match celebrations open after the swipe exit only for confirmed mutual matches. Why: visual rewards must not misrepresent saved choices or allow overlapping submissions.
