# RaaVe roadmap

- [x] Five pages: Home, Discover, How It Works, Safety, Get Started — with uploaded logo
- [x] Clerk phone OTP sign-in page (+91, resend cooldown, errors, change number)
- [x] Onboarding (name + interests) and dashboard, both sign-in protected
- [x] Log In / Log Out in the menu; Get Started button points to sign-in
- [x] Verify sign-in (real SMS delivery untested) → onboarding → dashboard → log out end to end
- [x] Replace phone sign-in with Continue with Google only
- [x] Complete profile onboarding and editable profile/preferences (18+, gender, photo, 3–15 interests)
- [x] Real location-filtered discovery, swipe like/pass, atomic mutual matching and blocking
- [x] Matches and matched conversation views; redirect completed members to Discover
- [x] Test onboarding, discovery, matching and privacy rules end to end (27 tests + signed-in browser flow)
- [x] Fix and verify the post-login setup-page failure with session cookies blocked (setup, reload, photo upload, save and profile readback; 18 regression tests)
- [x] Stop image generation at the user's request; use the 10 male and 10 female portraits already created
- [x] Add four neutral silhouette defaults without generating further portraits
- [x] Assign portraits once on the server, preserve existing photos, and remove upload requirements
- [x] Verify portrait persistence, gender changes, onboarding, discovery and matches (36 tests and signed-in browser checks)
- [x] Add bouncing Like hearts, pink particles, swift subtle Pass exits and a richer confirmed-match celebration; verified with temporary Clerk members, desktop/mobile checks and 20 regression tests
- [ ] User: rotate the Clerk secret key; in Clerk Dashboard turn off phone sign-in and keep Google on (add own Google credentials before going live)
