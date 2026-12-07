import { auth } from "@/server/auth/auth";

const publicAuthEndpoints = new Set([
  "GET /api/auth/get-session",
  "POST /api/auth/sign-in/email",
  "POST /api/auth/sign-out",
  "POST /api/auth/change-password",
]);

function handleAuthRequest(request: Request) {
  const { pathname } = new URL(request.url);
  if (!publicAuthEndpoints.has(`${request.method} ${pathname}`)) {
    return new Response(null, { status: 404 });
  }
  return auth.handler(request);
}

export { handleAuthRequest as GET, handleAuthRequest as POST };
