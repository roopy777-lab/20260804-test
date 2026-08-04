/**
 * Name of the httpOnly cookie that stores the backend JWT access token.
 * Shared between the login/logout route handlers, the proxy route, and
 * the root `proxy.ts` (Next.js Proxy, formerly "middleware") so all of
 * them agree on where the token lives.
 */
export const TOKEN_COOKIE = "access_token";
