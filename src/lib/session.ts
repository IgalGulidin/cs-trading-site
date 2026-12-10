// 🔒 Login sessions (plumbing — written by Claude).
//
// After Steam login we store a small SIGNED token in a cookie: { steamId }.
// "Signed" = it carries a stamp made with SESSION_SECRET. If anyone edits the
// cookie (e.g. swaps in someone else's SteamID), the stamp no longer matches
// and getSession() rejects it. The browser can't read it either (httpOnly).
import "server-only"; // build error if a Client Component ever imports this file
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "session";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days
const STEAM_ID_64 = /^\d{17}$/;

export type Session = {
  steamId: string; // SteamID64 — verified by Steam OpenID at login
};

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short in .env.local (see .env.example)");
  }
  return new TextEncoder().encode(secret);
}

/** Call ONLY after Steam has verified the login. Sets the session cookie. */
export async function createSession(steamId: string) {
  if (!STEAM_ID_64.test(steamId)) throw new Error("Invalid SteamID64");

  const token = await new SignJWT({ steamId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true, // JavaScript in the page can't read it (stops XSS stealing it)
    secure: process.env.NODE_ENV === "production", // HTTPS-only on the real site
    sameSite: "lax", // not sent on cross-site POSTs (basic CSRF protection)
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** Who is logged in? Returns null if nobody is (or the cookie is fake/expired). */
export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ["HS256"] });
    if (typeof payload.steamId !== "string" || !STEAM_ID_64.test(payload.steamId)) return null;
    return { steamId: payload.steamId };
  } catch {
    return null; // tampered, expired, or signed with a different secret
  }
}

/** Log out: remove the cookie. */
export async function deleteSession() {
  (await cookies()).delete(COOKIE_NAME);
}
