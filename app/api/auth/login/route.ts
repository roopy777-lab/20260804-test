// Login endpoint called by app/login/page.tsx. Forwards credentials to the
// backend and, on success, stores the returned JWT as an httpOnly cookie
// instead of handing it back to the browser — the client only ever learns
// the `user` object. This keeps the token out of reach of any client-side
// JS (and therefore XSS), at the cost of every backend call needing to go
// through app/api/proxy/[...path]/route.ts to attach it server-side.
import { NextRequest, NextResponse } from "next/server";
import { TOKEN_COOKIE } from "@/lib/auth";

const API_BASE_URL = process.env.API_BASE_URL;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  if (!body?.loginId || !body?.password) {
    return NextResponse.json({ message: "아이디와 비밀번호를 입력해주세요." }, { status: 400 });
  }

  const backendRes = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ loginId: body.loginId, password: body.password }),
  });

  const data = await backendRes.json().catch(() => null);

  if (!backendRes.ok) {
    // Normalize the 401 message — the backend's own copy is fine but we
    // pin it here so it doesn't silently change if the backend's wording does.
    return NextResponse.json(
      { message: backendRes.status === 401 ? "아이디 또는 비밀번호가 올바르지 않습니다." : data?.message ?? "로그인에 실패했습니다." },
      { status: backendRes.status },
    );
  }

  const res = NextResponse.json({ user: data.user });
  res.cookies.set(TOKEN_COOKIE, data.accessToken, {
    httpOnly: true,
    // Only require HTTPS in production so local http://localhost dev still works.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // 8 hours — arbitrary session length; the backend JWT's own expiry is
    // the real limit, this cookie just can't outlive it usefully anyway.
    maxAge: 60 * 60 * 8,
  });
  return res;
}
