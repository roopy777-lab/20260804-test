// Catch-all backend-for-frontend proxy. Every client-side call in this app
// (lib/api-client.ts's apiFetch) goes through here instead of hitting the
// backend directly, so the JWT — stored in an httpOnly cookie the browser
// JS can't read — can be attached server-side. This is what lets the
// frontend stay stateless about auth beyond "is there a cookie or not".
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { TOKEN_COOKIE } from "@/lib/auth";

const API_BASE_URL = process.env.API_BASE_URL;

/**
 * Forwards one request to `${API_BASE_URL}/${path}` and relays the
 * backend's response back to the browser largely unchanged (status,
 * JSON/text body, content-type).
 */
async function handle(req: NextRequest, path: string[], method: string) {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const search = req.nextUrl.search;
  const target = `${API_BASE_URL}/${path.join("/")}${search}`;

  const headers: HeadersInit = {};
  if (token) headers["authorization"] = `Bearer ${token}`;

  let body: BodyInit | undefined;
  const contentType = req.headers.get("content-type") ?? "";

  if (method !== "GET" && method !== "DELETE") {
    if (contentType.includes("multipart/form-data")) {
      // Re-parse into FormData rather than piping the raw stream, so fetch
      // regenerates its own multipart boundary header for the outgoing
      // request (used by the score Excel upload).
      body = await req.formData();
    } else if (contentType.includes("application/json")) {
      headers["content-type"] = "application/json";
      body = await req.text();
    }
  }

  const backendRes = await fetch(target, { method, headers, body });

  // DELETE endpoints in this backend return 204 with no body — passing an
  // empty string through NextResponse.json would incorrectly emit "null".
  if (backendRes.status === 204) {
    return new NextResponse(null, { status: 204 });
  }

  const resContentType = backendRes.headers.get("content-type") ?? "";
  if (resContentType.includes("application/json")) {
    const data = await backendRes.json().catch(() => null);
    return NextResponse.json(data, { status: backendRes.status });
  }

  const text = await backendRes.text();
  return new NextResponse(text, {
    status: backendRes.status,
    headers: { "content-type": resContentType || "text/plain" },
  });
}

// In Next.js (App Router), dynamic route `params` are async — must `await`
// before reading `.path`.
type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(req: NextRequest, { params }: RouteContext) {
  return handle(req, (await params).path, "GET");
}

export async function POST(req: NextRequest, { params }: RouteContext) {
  return handle(req, (await params).path, "POST");
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  return handle(req, (await params).path, "PATCH");
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  return handle(req, (await params).path, "DELETE");
}
