# Halcyon-Cafe

A QR ordering demo built with React and Vite. Try `/?table=04` for dine-in or `/kitchen` for the demo kitchen board.

Run `pnpm install` and `pnpm dev` to start locally. Run `pnpm exec tsc --noEmit && pnpm build` to verify the build.

Orders and status updates stay in the same browser. Payments are simulated, and receipt-sharing buttons open drafts rather than sending messages automatically.

## Deploy to Cloudflare Pages

In Cloudflare, create a **Pages** project named `halcyon-cafe` from the [GitHub repository](https://github.com/Harshit7613/halcyon-cafe). Select `main` for production after merging the review branch, or select `figma/halcyon-cafe` to deploy that branch directly. If you use a different Pages project name, update `name` in `wrangler.toml`.

| Setting | Value |
| --- | --- |
| Framework preset | Vite or None |
| Root directory | repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Build environment variable | `NODE_VERSION=22` |
| Compatibility flag | `nodejs_compat` (set in `wrangler.toml`; the static app does not depend on it) |

Cloudflare still uses the committed `pnpm-lock.yaml` to install dependencies; `npm run build` simply runs the existing Vite build script. If you use a direct-upload Pages project instead of a Git-connected one, run `pnpm install --frozen-lockfile && npm run build` and upload `dist`. Keep the output free of a root `404.html` so Cloudflare Pages uses its default SPA fallback for `/kitchen` and `/track/<order-code>`. Deploy at the origin root and leave `FIGMA_PUBLIC_URL` unset.

This repository does not use Next.js. There is no Next.js image optimizer to configure, no `/api/send-receipt` route to mark as Edge, and no need for a Next.js Cloudflare adapter. The client-side tracker loads from the SPA shell, and Vite's Node imports run at build time only.

The menu and event photography uses Git LFS. If your Pages checkout contains LFS pointer files instead of images, use direct upload from a checkout that has run `git lfs pull`; build after the images are downloaded. Check an event photo and a menu photo on the published page rather than relying only on a successful build.

The New Year campaign uses Indian Standard Time (IST) and stays active until midnight at the end of January 1, 2027. `NEWYEAR15` discounts eligible combo and party-platter lines before GST and does not stack with `WINTER15`.

Supabase is not connected in this workspace. `.env.example` lists the requested `NEXT_PUBLIC_SUPABASE_*` names for reference; the current Vite app does not read them. Setting those values in Pages alone does not turn on Supabase. Demo orders, kitchen state, and RSVPs remain browser-local. Names and phone numbers are not persisted by the RSVP form. Do not place Supabase service-role keys or messaging provider secrets in this static site.

### Check after publishing

- Open `/?table=04` and verify Dine-In shows table `04`.
- While the New Year campaign is active, open the **Events** chip and submit a sample RSVP. Verify that it says **Demo RSVP saved**, not that a table was booked.
- Place a demo order, open `/kitchen` in a second tab in the **same browser**, update the ticket, then refresh `/track/<order-code>` to confirm the direct URL loads and status stays in sync.
- **Blocked until Supabase is integrated:** Verify a real test order is written to `orders`, and that updating it from the kitchen changes the tracking page on a different device. Confirm staff-only write access before using real customer data.
