/**
 * Comprehensive Verification Suite for NEXUS Landing Page + Login-First Architecture
 * Tests:
 * 1. Logged-out "/" serves public landing page with "Log in" and "Sign up" (200 OK)
 * 2. Landing page has ZERO links pointing directly to protected app routes
 * 3. Logged-out access to protected pages redirects to /login?callbackUrl=...
 * 4. Logged-out access to protected APIs returns 401 JSON
 * 5. Socket.io handshake without token is rejected with "unauthorized"
 * 6. Public allowlist pages (/, /login, /register, /forgot-password, /rules, /company/pricing, /privacy, /terms, /api/health, /api/billing/webhook) accessible without session
 * 7. Authenticated USER visiting "/" -> /dashboard; COMPANY visiting "/" -> /company/dashboard
 * 8. Authenticated USER/COMPANY visiting /login or /register -> redirected to role home
 * 9. Post-login callbackUrl honored for safe relative paths; open redirect attacks (https://evil.com, //evil.com, javascript:) safely blocked
 * 10. Role separation: USER cannot open /company/* (except public /company/pricing); COMPANY cannot open developer pages
 * 11. Back-button cache prevention: Cache-Control: no-store on authenticated pages
 * 12. Stripe webhook works without session
 */

const { encode } = require("next-auth/jwt");
const { io } = require("socket.io-client");

const BASE_URL = "http://localhost:3000";
const BACKEND_URL = "http://localhost:5001";
const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345";

let passedCount = 0;
let failedCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passedCount++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failedCount++;
  }
}

async function request(urlPath, options = {}) {
  const url = `${BASE_URL}${urlPath}`;
  return await fetch(url, {
    redirect: "manual",
    ...options,
  });
}

// Generate NextAuth session cookie for testing
async function createSessionCookie(payload) {
  const token = await encode({
    token: {
      id: payload.id || "test-user-id",
      email: payload.email || "alex@nexus.dev",
      name: payload.name || "alex_coder",
      role: payload.role || "USER",
      sub: payload.id || "test-user-id",
      ...payload,
    },
    secret: NEXTAUTH_SECRET,
  });

  return `next-auth.session-token=${token}`;
}

async function runTests() {
  console.log("\n=======================================================");
  console.log("🧪 NEXUS PUBLIC LANDING PAGE + LOGIN-FIRST VERIFICATION");
  console.log("=======================================================\n");

  // -----------------------------------------------------------
  // TEST GROUP 1: Public Landing Page ("/") Unauthenticated
  // -----------------------------------------------------------
  console.log("--- TEST GROUP 1: Public Landing Page ('/') Unauthenticated ---");

  const landingRes = await request("/");
  assert(landingRes.status === 200, `GET / returns status 200 OK (got ${landingRes.status})`);
  const landingHtml = await landingRes.text();

  assert(
    landingHtml.includes("Log in") || landingHtml.includes("Sign in") || landingHtml.includes("SIGN IN"),
    `Landing page renders "Log in" / "Sign in" link/button`
  );
  assert(
    landingHtml.includes("Sign up") || landingHtml.includes("Join arena") || landingHtml.includes("JOIN ARENA") || landingHtml.includes("Join Arena"),
    `Landing page renders "Sign up" / "Join arena" primary CTA`
  );
  assert(
    landingHtml.includes("twoSum") || landingHtml.includes("TELEMETRY"),
    `Landing page renders interactive arena visual or preview`
  );
  assert(
    landingHtml.toLowerCase().includes("combat") || landingHtml.toLowerCase().includes("speed"),
    `Landing page renders combat arena system section`
  );
  assert(
    landingHtml.includes("How it works") || landingHtml.toLowerCase().includes("multiplayer") || landingHtml.toLowerCase().includes("radar"),
    `Landing page renders how it works / architecture steps`
  );
  assert(
    landingHtml.toLowerCase().includes("for employers") || landingHtml.toLowerCase().includes("companies"),
    `Landing page renders "For companies / employers" section`
  );
  assert(
    landingHtml.toLowerCase().includes("codequest") || landingHtml.toLowerCase().includes("protocol"),
    `Landing page renders platform branding and overview`
  );

  // -----------------------------------------------------------
  // TEST GROUP 2: Landing Page Links Audit (No Protected Route Links)
  // -----------------------------------------------------------
  console.log("\n--- TEST GROUP 2: Landing Page Link Security Audit ---");

  // Extract all href values from the landing page HTML
  const hrefMatches = [...landingHtml.matchAll(/href=["']([^"']+)["']/g)].map((m) => m[1]);
  const protectedRoutePrefixes = ["/dashboard", "/problems", "/battle", "/communities", "/friends", "/leaderboard", "/profile", "/settings"];

  let forbiddenLinksFound = [];
  for (const href of hrefMatches) {
    for (const prefix of protectedRoutePrefixes) {
      if (href === prefix || href.startsWith(`${prefix}/`)) {
        forbiddenLinksFound.push(href);
      }
    }
  }

  assert(
    forbiddenLinksFound.length === 0,
    `Landing page contains 0 links to protected app routes (found: ${forbiddenLinksFound.join(", ") || "none"})`
  );

  // Verify all CTA buttons lead to /register or /login
  const ctaLinks = hrefMatches.filter((h) => h.startsWith("/register") || h.startsWith("/login"));
  assert(
    ctaLinks.length >= 4,
    `Landing page contains proper auth CTAs to /register and /login (found ${ctaLinks.length})`
  );
  assert(
    hrefMatches.some((h) => h.includes("/register?role=company")),
    `Recruiter CTA properly routes to /register?role=company`
  );

  // -----------------------------------------------------------
  // TEST GROUP 3: Unauthenticated Protected Page Redirection
  // -----------------------------------------------------------
  console.log("\n--- TEST GROUP 3: Protected Page Access Redirection ---");

  const protectedPages = [
    "/dashboard",
    "/problems",
    "/battle",
    "/communities",
    "/company/dashboard",
    "/settings",
    "/profile",
    "/leaderboard",
  ];

  for (const page of protectedPages) {
    const res = await request(page);
    const loc = res.headers.get("location") || "";
    assert(
      res.status === 307 || res.status === 308,
      `GET ${page} returns redirect status ${res.status}`
    );
    const expectedPrefix = `/login?callbackUrl=${encodeURIComponent(page)}`;
    assert(
      loc.startsWith(expectedPrefix) || loc.includes(`callbackUrl=${encodeURIComponent(page)}`),
      `GET ${page} redirects to /login with callbackUrl (got ${loc})`
    );
  }

  // -----------------------------------------------------------
  // TEST GROUP 4: Unauthenticated Protected APIs Return 401 JSON
  // -----------------------------------------------------------
  console.log("\n--- TEST GROUP 4: Unauthenticated Protected APIs Return 401 JSON ---");

  const protectedApis = [
    { path: "/api/user/profile", method: "GET" },
    { path: "/api/communities", method: "GET" },
    { path: "/api/execution/run", method: "POST" },
    { path: "/api/voice/token", method: "POST" },
  ];

  for (const api of protectedApis) {
    const res = await request(api.path, {
      method: api.method,
      headers: { "Content-Type": "application/json" },
      body: api.method === "POST" ? JSON.stringify({}) : undefined,
    });

    assert(res.status === 401, `${api.method} ${api.path} returns 401 Unauthorized (got ${res.status})`);
    const cType = res.headers.get("content-type") || "";
    assert(
      cType.includes("application/json"),
      `${api.method} ${api.path} returns JSON response (got ${cType})`
    );
    const json = await res.json().catch(() => ({}));
    assert(
      json.error === "Unauthorized",
      `${api.method} ${api.path} body contains { error: "Unauthorized" }`
    );
  }

  // -----------------------------------------------------------
  // TEST GROUP 5: Socket.io Handshake Rejection without Token
  // -----------------------------------------------------------
  console.log("\n--- TEST GROUP 5: Socket.io Realtime Security ---");

  await new Promise((resolve) => {
    const socket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnection: false,
      timeout: 3000,
    });

    socket.on("connect", () => {
      assert(false, "Socket.io unexpectedly allowed unauthenticated connection");
      socket.disconnect();
      resolve();
    });

    socket.on("connect_error", (err) => {
      assert(
        err.message === "unauthorized" || err.message.toLowerCase().includes("auth") || err.message.toLowerCase().includes("token"),
        `Socket.io correctly rejected handshake without token: "${err.message}"`
      );
      socket.disconnect();
      resolve();
    });
  });

  // -----------------------------------------------------------
  // TEST GROUP 6: Public Allowlist Endpoints (No Session Required)
  // -----------------------------------------------------------
  console.log("\n--- TEST GROUP 6: Public Allowlist Pages & APIs ---");

  const publicPages = [
    "/rules",
    "/company/pricing",
    "/privacy",
    "/terms",
    "/forgot-password",
  ];

  for (const p of publicPages) {
    const res = await request(p);
    assert(res.status === 200, `Public page ${p} is accessible without session (status ${res.status})`);
  }

  const healthRes = await request("/api/health");
  assert(healthRes.status === 200, `Frontend /api/health accessible without session (status 200)`);
  const healthData = await healthRes.json().catch(() => ({}));
  assert(healthData.status === "ok", `/api/health returns status "ok"`);

  const backendHealthRes = await fetch(`${BACKEND_URL}/api/health`);
  assert(backendHealthRes.status === 200, `Backend /api/health returns 200`);

  const webhookRes = await request("/api/billing/webhook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "test" }),
  });
  assert(
    webhookRes.status === 400 || webhookRes.status === 200,
    `Stripe webhook accessible without session (signature check returned ${webhookRes.status})`
  );

  // -----------------------------------------------------------
  // TEST GROUP 7: Logged-in Visitors on "/", "/login", "/register"
  // -----------------------------------------------------------
  console.log("\n--- TEST GROUP 7: Authenticated Post-Login & Home Redirection ---");

  const userCookie = await createSessionCookie({
    id: "alex_id_123",
    email: "alex@nexus.dev",
    role: "USER",
  });

  const companyCookie = await createSessionCookie({
    id: "recruiter_id_456",
    email: "recruiter@finscale.io",
    role: "COMPANY",
  });

  // Logged in USER visiting "/" -> /dashboard
  const userRoot = await request("/", { headers: { Cookie: userCookie } });
  assert(
    userRoot.headers.get("location") === "/dashboard",
    `Logged in USER visiting "/" redirects to /dashboard (got ${userRoot.headers.get("location")})`
  );

  // Logged in COMPANY visiting "/" -> /company/dashboard
  const companyRoot = await request("/", { headers: { Cookie: companyCookie } });
  assert(
    companyRoot.headers.get("location") === "/company/dashboard",
    `Logged in COMPANY visiting "/" redirects to /company/dashboard (got ${companyRoot.headers.get("location")})`
  );

  // Logged in USER visiting /login -> /dashboard
  const userLogin = await request("/login", { headers: { Cookie: userCookie } });
  assert(
    userLogin.headers.get("location") === "/dashboard",
    `Logged in USER visiting /login redirects to /dashboard (got ${userLogin.headers.get("location")})`
  );

  // Logged in USER visiting /register -> /dashboard
  const userRegister = await request("/register", { headers: { Cookie: userCookie } });
  assert(
    userRegister.headers.get("location") === "/dashboard",
    `Logged in USER visiting /register redirects to /dashboard (got ${userRegister.headers.get("location")})`
  );

  // Logged in COMPANY visiting /login -> /company/dashboard
  const companyLogin = await request("/login", { headers: { Cookie: companyCookie } });
  assert(
    companyLogin.headers.get("location") === "/company/dashboard",
    `Logged in COMPANY visiting /login redirects to /company/dashboard (got ${companyLogin.headers.get("location")})`
  );

  // -----------------------------------------------------------
  // TEST GROUP 8: Post-Login callbackUrl & Open Redirect Prevention
  // -----------------------------------------------------------
  console.log("\n--- TEST GROUP 8: Safe callbackUrl vs Malicious Open Redirects ---");

  // Safe relative callbackUrl
  const userSafeCallback = await request("/login?callbackUrl=/problems", {
    headers: { Cookie: userCookie },
  });
  assert(
    userSafeCallback.headers.get("location") === "/problems",
    `Safe callbackUrl (/problems) is honored for USER (got ${userSafeCallback.headers.get("location")})`
  );

  // Malicious https://evil.com
  const evilRedirect1 = await request("/login?callbackUrl=https://evil.com", {
    headers: { Cookie: userCookie },
  });
  assert(
    evilRedirect1.headers.get("location") === "/dashboard",
    `Malicious callbackUrl (https://evil.com) ignored -> falls back to /dashboard (got ${evilRedirect1.headers.get("location")})`
  );

  // Protocol-relative //evil.com
  const evilRedirect2 = await request("/login?callbackUrl=//evil.com/hack", {
    headers: { Cookie: userCookie },
  });
  assert(
    evilRedirect2.headers.get("location") === "/dashboard",
    `Protocol-relative callbackUrl (//evil.com) ignored -> falls back to /dashboard (got ${evilRedirect2.headers.get("location")})`
  );

  // Scheme-based javascript:alert(1)
  const evilRedirect3 = await request("/login?callbackUrl=javascript:alert(1)", {
    headers: { Cookie: userCookie },
  });
  assert(
    evilRedirect3.headers.get("location") === "/dashboard",
    `Scheme-based callbackUrl (javascript:) ignored -> falls back to /dashboard (got ${evilRedirect3.headers.get("location")})`
  );

  // -----------------------------------------------------------
  // TEST GROUP 9: Strict Role Separation (USER vs COMPANY)
  // -----------------------------------------------------------
  console.log("\n--- TEST GROUP 9: Strict Role Separation ---");

  // USER visiting /company/dashboard -> redirected to /dashboard
  const userVisitingCompany = await request("/company/dashboard", {
    headers: { Cookie: userCookie },
  });
  assert(
    userVisitingCompany.status === 307 || userVisitingCompany.status === 308,
    `USER visiting /company/dashboard returns redirect (got ${userVisitingCompany.status})`
  );
  assert(
    userVisitingCompany.headers.get("location") === "/dashboard",
    `USER visiting /company/dashboard redirects to /dashboard (got ${userVisitingCompany.headers.get("location")})`
  );

  // USER visiting /company/pricing (public view-only) -> allowed!
  const userVisitingPricing = await request("/company/pricing", {
    headers: { Cookie: userCookie },
  });
  assert(
    userVisitingPricing.status === 200,
    `USER visiting public /company/pricing is allowed (got ${userVisitingPricing.status})`
  );

  // COMPANY visiting /problems -> redirected to /company/dashboard
  const companyVisitingProblems = await request("/problems", {
    headers: { Cookie: companyCookie },
  });
  assert(
    companyVisitingProblems.headers.get("location") === "/company/dashboard",
    `COMPANY visiting /problems redirects to /company/dashboard (got ${companyVisitingProblems.headers.get("location")})`
  );

  // COMPANY visiting /battle -> redirected to /company/dashboard
  const companyVisitingBattle = await request("/battle", {
    headers: { Cookie: companyCookie },
  });
  assert(
    companyVisitingBattle.headers.get("location") === "/company/dashboard",
    `COMPANY visiting /battle redirects to /company/dashboard (got ${companyVisitingBattle.headers.get("location")})`
  );

  // -----------------------------------------------------------
  // TEST GROUP 10: Back-Button History Security (Cache-Control: no-store)
  // -----------------------------------------------------------
  console.log("\n--- TEST GROUP 10: Back-Button History Security & Cache Control ---");

  const authedDash = await request("/dashboard", {
    headers: { Cookie: userCookie },
  });
  const cacheControl = authedDash.headers.get("cache-control") || "";
  const pragma = authedDash.headers.get("pragma") || "";
  const expires = authedDash.headers.get("expires") || "";

  assert(
    cacheControl.includes("no-store"),
    `Cache-Control header includes "no-store" on authenticated response (got "${cacheControl}")`
  );
  assert(
    cacheControl.includes("must-revalidate") || cacheControl.includes("no-cache"),
    `Cache-Control header includes revalidation directive (got "${cacheControl}")`
  );
  assert(
    pragma === "no-cache",
    `Pragma header equals "no-cache"`
  );
  assert(
    expires === "0",
    `Expires header equals "0"`
  );

  // -----------------------------------------------------------
  // Summary
  // -----------------------------------------------------------
  console.log("\n=======================================================");
  console.log(`📊 RESULTS: ${passedCount} PASSED, ${failedCount} FAILED`);
  console.log("=======================================================\n");

  if (failedCount > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
