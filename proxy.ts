// Next.js 16's "Proxy" file (the renamed successor to `middleware.ts` — the
// file and exported function must both be named `proxy`, not `middleware`,
// or the build fails with "missing expected function export name").
// Runs before every page route (per `config.matcher` below) and enforces
// the login gate: this app has no client-side auth check anywhere else.
import { NextRequest, NextResponse } from "next/server";
import { TOKEN_COOKIE } from "@/lib/auth";

export function proxy(req: NextRequest) {
  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  const isLoginPage = req.nextUrl.pathname === "/login";

  // No token and not already heading to /login → force through the login page.
  if (!token && !isLoginPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Already authenticated but trying to revisit /login → skip straight to the app.
  if (token && isLoginPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// Exclude API routes and static assets — the API proxy route enforces its
// own auth by forwarding (or omitting) the Authorization header, and this
// redirect logic would break JSON/asset responses if it ran on them too.
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
