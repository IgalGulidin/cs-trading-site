@AGENTS.md

# SkinSwipe — CS2 swipe-to-trade site

A free, non-profit, community-made CS2 skin trading site with a Tinder-style swipe UI.
The owner is building it **to learn to code** — they are a beginner.

## How we work (IMPORTANT)

**Learning mode "C" — updated Dec 2026: "Claude writes it in chat, the user types it by hand":**
- Claude does the boring setup / plumbing **directly in files** (config, `.env`, installs,
  auth/session/crypto code, security). Tell the user what was added and why.
- For the interesting parts (UI components, routes, core logic) Claude writes the **complete,
  commented code in the chat**, one step at a time, and the user **types it in by hand**.
  - Before handing code over, Claude tests it (write a temp copy → `tsc`/lint/curl → delete or
    restore the user's file) so the user only types code that is known to work.
  - Always give the exact file path + a small folder tree for new files (user once created
    `src/api/...` instead of `src/app/api/...`, then lost the `steam/` folder while moving).
  - End each step with "New concepts in this step" (short bullets) and "Test it:" instructions.
- When the user says "review": read their files, run `npm run lint` + `npx tsc --noEmit`, compare
  with what was given; list what's good, then exact typos/fixes (line numbers). Common slips so
  far: skipped lines right after a `//` comment (looked "commented out"), `aoi`/`api`, `2x1`/`2xl`,
  `hober`, VS Code auto-importing `{ div } from "motion/react-client"` — check imports!
- Don't rewrite the user's files without asking — point at the line and let them fix it.
- Explain concepts simply (they asked to practice the basics: variables, `if`, arrays, `.map`, JSX).

## Product decisions (already made — don't re-ask)

- **Web only**, mobile-first (phone experience like csgoempire / csgoroll). No native app.
- **Swipe right** → saved to **Likes**. If the other user also liked one of your listings → **Match**
  (notification + trade room). From Likes you can also **send an offer** (pick your items).
  Optional "Super Like" = send an offer directly.
- **Listings** contain 1–N items (solo items AND bundles, max ~6) + a "looking for" text.
- Cards show: image, name, wear (FN/MW/FT/WW/BS), float, StatTrak™ / Souvenir as small
  coloured labels (user prefers labels over coloured borders). Later: stickers, pattern, price.
- **Item-for-item only. No cash, no payments.** The site **never holds items** (no trade bots):
  trades happen peer-to-peer via Steam trade offers; the site verifies completion by
  comparing inventories.
- Budget: up to ~$50/month for hosting.

## Security / anti-scam / anti-bot (top priority)

- Login only via **Steam OpenID**. **Never ask for a Steam API key** — show a banner saying so.
- Account requirements: not limited, minimum account age, owns CS2, public inventory,
  no trade/VAC bans (`GetPlayerBans`).
- Rate limits (Upstash Redis) on swipes/offers/listings; Cloudflare + Turnstile on sign-up & offers.
- Show SteamID64, account age, completed trades prominently (anti-impersonation).
- Locked trade summary ("the Steam offer must contain EXACTLY these items/floats").
- Filter/warn on external links in chat. Reputation only from verified trades. Reports.
- Validate all input with Zod; HTTP-only secure cookies; CSRF; CSP; Supabase RLS; secrets in `.env` only.

## Stack

Next.js **16.4.6** (App Router, `src/` dir, Cache Components on) · React 19 · TypeScript · Tailwind v4 ·
**`motion` v14** (formerly Framer Motion — import from `"motion/react"`) · **`jose`** (signs the
session cookie, HS256 JWT) · **`server-only`**.
Planned: Supabase Postgres + realtime, Drizzle or Prisma, Zod,
Upstash Redis, Cloudflare Turnstile, Vercel hosting.

## Project layout

- `src/app/` — pages: `/` swipe feed, `/likes`, `/matches`, `/profile`; `layout.tsx` = dark mobile shell + bottom nav
- `src/app/page.tsx` — Server Component; passes `MOCK_LISTINGS` to `<SwipeDeck>`
- `src/components/BottomNav.tsx` — bottom navigation
- `src/components/ListingCard.tsx` — the card (user + Claude). Commented **reference version** —
  point back to it in future tasks.
- `src/components/SwipeDeck.tsx` — `"use client"` swipe stack (Claude; arrow keys written by the user)
- `src/app/profile/page.tsx` — login status (user-typed): `<Suspense>` + async `LoginStatus` →
  "Sign in through Steam" + never-ask-for-password/API-key banner, or SteamID64 + Log out (POST form)
- `src/app/api/auth/steam/route.ts` — GET → redirect to Steam OpenID login (user-typed)
- `src/app/api/auth/steam/callback/route.ts` — verifies the OpenID response (mode, op_endpoint,
  return_to, signed fields, SteamID64 regex, then `check_authentication` POST to Steam) →
  `createSession` → redirect `/profile`; any failure → `/profile?error=login_failed` (user-typed)
- `src/app/api/auth/logout/route.ts` — POST → delete cookie → 303 to `/profile` (Claude)
- `src/lib/session.ts` — `createSession` / `getSession` / `deleteSession`; signed httpOnly cookie
  `session` = `{ steamId }`, 7 days, sameSite lax, secure in production (Claude, plumbing)
- `.env.local` (git-ignored, **one per machine**): `APP_URL`, `SESSION_SECRET`. Template: `.env.example`.
- `src/types/item.ts` — `Item`, `Listing`, `Wear`, `WEAR_NAMES` (shared types)
- `src/lib/mock-data.ts` — 3 fake listings (one is a 3-item bundle) until we have a database
- `src/lib/config.ts` — `SITE_NAME` (placeholder name "SkinSwipe")
- `next.config.ts` — security headers + allowed image hosts (Steam CDN, placehold.co)

## Roadmap

1. ✅ Setup: Next.js + TS + Tailwind, mobile layout, security headers
2. **← IN PROGRESS:** Steam login — ✅ OpenID login, verification, signed session cookie, logout.
   Still to do: see "Next steps" below.
3. Inventory import + caching
4. Create-listing form (bundles)
5. Swipe feed — ✅ card + swipe gesture done (on mock data); feed ranking still to do
6. Likes, matches, offers, notifications
7. Trade verification + reputation
8. Hardening (rate limits, Turnstile, account checks, CSP) → launch

## Current status (update this as we go)

Last session: **2026-12-10 on the laptop** (user is back on the **desktop** for the next week).
Everything committed and pushed to `main`. Lint = only the accepted `<img>` warnings; `tsc` clean;
`next build` passes (`/profile` is Partial Prerender thanks to `<Suspense>`).

- ✅ **Steam login works end-to-end** (tested by the user with their real account; Claude tested
  forged OpenID responses and tampered cookies → both rejected).

- ✅ **ListingCard** — image, owner, StatTrak™/Souvenir labels, wear · float (only if `wear`),
  bundle thumbnails + "+N items", total value.
- ✅ **SwipeDeck** — drag/fling, ✕/♥ buttons, or ← / → keys; tilt + LIKE/NOPE stamps; next card
  peeks behind; "No more listings" + Start over. Likes live only in React state (`likedIds`) —
  **not saved yet** (needs login + database).
- ✅ Next.js upgraded 16.4.4 → 16.4.6 (security advisories). `npm audit --omit=dev` = 0 vulnerabilities.

### Next steps (Steam login, continued)
1. Show the `?error=login_failed` message on `/profile` (small, good first task on the desktop).
2. Steam profile name + avatar via `GetPlayerSummaries` — needs the **site's own** Steam Web API key
   in `.env.local` (`STEAM_API_KEY`, never the user's key). Show name/avatar/SteamID64 on Profile.
3. Account checks at login: `GetPlayerBans` (no trade/VAC bans), account age, owns CS2, public
   inventory → reject with a clear message.
4. Later with the database: store users; replay protection for `openid.response_nonce`.

### What the user has learned (reinforce these)
- JSX, `&&`, ternary, `.map` + `key`, `.slice`, `.reduce`, `!== null` vs falsy `0`,
  `useState`, `useEffect` + cleanup, `"use client"`.
- **Rules of Hooks** (top level only, before any early `return`) — they got this wrong once.
- **Stale closures**: `useEffect(..., [])` remembers first-render values.
- Matching `{ }` braces — suggest VS Code bracket highlighting + Shift+Alt+F to format.
- **Git merges**: conflicts often need **both** sides; never hand-edit `package-lock.json`
  (take one side, then `npm install`). They stopped and asked instead of guessing — encourage that.
- Remember to save files (Ctrl+S) before asking for a review.
- Route handlers (`route.ts` + `GET`/`POST`), folder path = URL, `process.env`, template strings,
  `??`, guard clauses (`return fail()`), `await fetch`, regex capture `match[1]`,
  async Server Components + `<Suspense>`, POST forms, `&apos;` in JSX.
- Security ideas: never trust the browser — verify with the source (Steam); signed cookies
  (jose = "wax seal", NOT storage like Redis); a failing security check must reject, not accept.
- Debugging: `console.log` in server code shows in the `npm run dev` terminal, not the browser.
- Git: `.env*` is in `.gitignore` (except `.env.example`), so `git add .` is safe — still check
  `git status` before committing. Prefers several small commits over one big one.

## Notes

- Works on **two Windows machines** (desktop + laptop) via GitHub: github.com/IgalGulidin/cs-trading-site.
  **When starting on the other machine:** `git pull` → `npm install` (new deps: `jose`, `server-only`)
  → make sure `.env.local` exists (copy `.env.example`, generate a `SESSION_SECRET` with the command
  in it) → restart `npm run dev`.
- ⚠️ **Desktop (as of 2026-12-10)** has an old **uncommitted change** from before the laptop week
  (probably only `CLAUDE.md`). Before `git pull` there: run `git status`; if only `CLAUDE.md`,
  discard it with `git checkout -- CLAUDE.md`; if anything else, look at it with the user first.
  Then the user also hadn't typed the step the desktop session gave — ignore it, this file is current.
- PowerShell may block `npm` ("running scripts is disabled on this system"). Fix once per machine:
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (or use `npm.cmd`).
- If `tsc` says `Cannot find name 'LayoutProps'`, the generated types are missing:
  run `npx next typegen` (or `npm run dev` once).
- Python is not installed on the laptop — don't rely on it for scripts.
- Do NOT run `npm audit fix --force`.
- The `<img>` lint warning is accepted for now; switch to `next/image` later.
- `next build` / `next dev` may stop once with a Next.js security-upgrade reminder
  (`experimental.agentUpgrade: "security"` in `next.config.ts`); retrying continues.
