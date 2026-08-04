// Clears the auth cookie set by app/api/auth/login/route.ts. There's
// nothing to invalidate on the backend (it's a stateless JWT), so this is
// just a client-visible way to drop the cookie — proxy.ts then redirects
// the now-unauthenticated user to /login on their next navigation.
import { NextResponse } from "next/server";
import { TOKEN_COOKIE } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(TOKEN_COOKIE);
  return res;
}
