// POST /api/auth/logout — removes the session cookie (plumbing — written by Claude).
// It's POST, not GET, so another site can't log you out with a hidden <img src="...">.
import { deleteSession } from "@/lib/session";

export async function POST() {
  await deleteSession();
  // 303 = "done, now GO (with a normal GET) to the profile page"
  return Response.redirect(`${process.env.APP_URL}/profile`, 303);
}
