import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const NEXTAUTH_SECRET =
  process.env.NEXTAUTH_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345";

// Candidate developer routes forbidden for COMPANY accounts
function isDeveloperOnlyRoute(pathname: string): boolean {
  const devRoutes = [
    "/dashboard",
    "/problems",
    "/battle",
    "/communities",
    "/friends",
    "/leaderboard",
    "/profile",
    "/settings",
    "/opportunities",
    "/onboarding",
  ];
  return devRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

// Open redirect validator and role access checker
function isSafeCallbackUrl(url: string | null, role: string): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();

  // Must start with single slash, not double slash or backslash
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return false;
  }

  // Reject URL scheme indicators (http:, https:, javascript:, data:, etc.)
  if (trimmed.includes(":")) {
    return false;
  }

  // Reject auth routes to prevent redirect loops
  if (trimmed.startsWith("/login") || trimmed.startsWith("/register")) {
    return false;
  }

  // Role permissions check on callbackUrl
  if (role !== "COMPANY" && trimmed.startsWith("/company") && trimmed !== "/company/pricing") {
    return false;
  }
  if (role === "COMPANY" && isDeveloperOnlyRoute(trimmed)) {
    return false;
  }

  return true;
}

function getRoleHome(role?: string): string {
  return role === "COMPANY" ? "/company/dashboard" : "/dashboard";
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // 1. Check Public Allowlist (accessible without session)
  const isPublic =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/rules" ||
    pathname === "/company/pricing" ||
    pathname === "/privacy" ||
    pathname === "/terms" ||
    pathname === "/api/health" ||
    pathname === "/api/billing/webhook" ||
    pathname.startsWith("/api/auth/");

  // 2. Extract Session Token
  const token = await getToken({
    req,
    secret: NEXTAUTH_SECRET,
  });

  const isAuthenticated = !!token;
  const role = (token?.role as string) || "USER";

  // Forward pathname in request headers for downstream server components
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-pathname", pathname);

  // Helper to attach no-store cache headers
  const applyNoCacheHeaders = (res: NextResponse) => {
    res.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0"
    );
    res.headers.set("Pragma", "no-cache");
    res.headers.set("Expires", "0");
    return res;
  };

  // 3. Unauthenticated Request Handling
  if (!isAuthenticated) {
    // Public allowlist endpoints are accessible
    if (isPublic) {
      return NextResponse.next({
        request: { headers: requestHeaders },
      });
    }

    // Unauthenticated API calls return 401 JSON (not HTML redirects)
    if (pathname.startsWith("/api/")) {
      return applyNoCacheHeaders(
        NextResponse.json(
          { error: "Unauthorized", message: "Authentication required" },
          { status: 401 }
        )
      );
    }

    // Any other protected app page redirects to /login with callbackUrl
    const callback = encodeURIComponent(pathname + search);
    const loginUrl = new URL(`/login?callbackUrl=${callback}`, req.url);
    return applyNoCacheHeaders(NextResponse.redirect(loginUrl));
  }

  // 4. Authenticated Request Handling
  // Logged-in visitors on "/", "/login", or "/register" redirect to their role home
  if (pathname === "/") {
    const destination = getRoleHome(role);
    return applyNoCacheHeaders(NextResponse.redirect(new URL(destination, req.url)));
  }

  if (pathname === "/login" || pathname === "/register") {
    const rawCallback = req.nextUrl.searchParams.get("callbackUrl");
    const targetUrl =
      rawCallback && isSafeCallbackUrl(rawCallback, role)
        ? rawCallback
        : getRoleHome(role);
    return applyNoCacheHeaders(NextResponse.redirect(new URL(targetUrl, req.url)));
  }

  // 5. Role Separation Enforcement
  // USER cannot access company pages (except public /company/pricing) -> redirect to /dashboard
  if (role !== "COMPANY" && pathname.startsWith("/company") && pathname !== "/company/pricing") {
    return applyNoCacheHeaders(NextResponse.redirect(new URL("/dashboard", req.url)));
  }

  // COMPANY cannot access developer candidate pages -> redirect to /company/dashboard
  if (role === "COMPANY" && isDeveloperOnlyRoute(pathname)) {
    return applyNoCacheHeaders(
      NextResponse.redirect(new URL("/company/dashboard", req.url))
    );
  }

  // 6. Authorized Protected Content: apply no-store headers to prevent back-button caching
  const res = NextResponse.next({
    request: { headers: requestHeaders },
  });
  return applyNoCacheHeaders(res);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf)$).*)",
  ],
};
