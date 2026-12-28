# Halcyon-Cafe

A QR ordering demo built with React and Vite. Try `/?table=04` for dine-in or `/kitchen` for the demo kitchen board.

Run `pnpm install` and `pnpm dev` to start locally. Run `pnpm exec tsc --noEmit && pnpm build` to verify the build.

Orders and status updates stay in the same browser. Payments are simulated, and receipt-sharing buttons open drafts rather than sending messages automatically.

## Deploy to Cloudflare Pages

In Cloudflare, create a **Pages** project from this GitHub repository and select the branch that contains the app.

| Setting | Value |
| --- | --- |
| Framework preset | Vite or None |
| Root directory | repository root |
| Build command | `pnpm build` |
| Build output directory | `dist` |
| Build environment variable | `NODE_VERSION=22` |

For direct upload, run `pnpm install --frozen-lockfile && pnpm build` and upload `dist`. Keep the output free of a root `404.html` so Cloudflare Pages uses its default SPA fallback for `/kitchen` and `/track/<order-code>`. Deploy at the origin root and leave `FIGMA_PUBLIC_URL` unset. No SSR adapter, Next.js runtime, or Pages Functions are required for this Vite build. Node modules used by Vite run at build time only.

The New Year campaign uses Indian Standard Time (IST) and stays active until midnight at the end of January 1, 2027. `NEWYEAR15` discounts eligible combo and party-platter lines before GST and does not stack with `WINTER15`.

Supabase is not connected in this workspace. RSVPs use a browser-only demo record with the event, party size, and a reference code; name and phone are not persisted. Cloudflare deployment does not enable live reservations, shared order tracking, or automatic messaging. Do not place Supabase service-role keys or messaging provider secrets in this static site.
