import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Profile</h1>
      {/* Reading the login cookie must wait for the real visitor, so that part sits in <Suspense>. The rest of the page (the title) shows instantly. */}
      <Suspense fallback={<p className="text-zinc-400">Loading...</p>}>
        <LoginStatus />
      </Suspense>
    </>
  );
}

async function LoginStatus() {
  const session = await getSession()
  
  if (!session) {
    return (
    <div className="flex flex-col gap-4">
    <p className="text-zinc-400">Sign in to create listings and start trading.</p>
    <a 
      href="/api/auth/steam"
      className="rounded-lg bg-zinc-100 px-4 py-3 text-center font-semibold text-zinc-900 hover:bg-white"
      >
        Sign in through Steam
      </a>
      <p className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-300">
        We will <b>never</b> ask for your Steam password or API key. You log in on steamcommunity.com only. If a site asks for them, it&apos;s a scam.
      </p>
  </div>
  )
}

return (
  <div className="flex flex-col gap-4">
    <p className="font-semibold">Logged in</p>
    <p className="text-sm text-zinc-400">
      SteamID64: <span className="font-mono text-zinc-100">{session.steamId}</span>
    </p>
    {/* Logout is a POST form, so other sites can't log you out with a sneaky link. */}
    <form action="/api/auth/logout" method="POST">
      <button className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700">
        Log Out
      </button>
    </form>
  </div>
)
}