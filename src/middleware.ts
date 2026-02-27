import { NextResponse, NextRequest } from "next/server";
import "dotenv/config";

/**
 * Handles CORS (Cross-Origin Resource Sharing) for incoming API requests.
 *
 * Checks origin of incoming request against list of allowed origins
 * and dynamically sets CORS headers for permitted origins. For non-allowed origins, it returns
 * response without modifying CORS headers.
 *
 * @param {NextRequest} request - Incoming HTTP request object provided by Next.js.
 * @returns {NextResponse} HTTP response object with or without CORS headers, based on origin.
 *
 * Behavior:
 * - Adds following headers for allowed origins:
 *   - `Access-Control-Allow-Origin`: Origin of incoming request.
 *   - `Access-Control-Allow-Methods`: Allowed HTTP methods (GET, POST, PUT, DELETE, OPTIONS).
 *   - `Access-Control-Allow-Headers`: Allowed headers (Content-Type, Authorization).
 *   - `Access-Control-Allow-Credentials`: Indicates credentials are allowed.
 * - For non-allowed origins, no CORS headers are added.
 */
export function middleware(request: NextRequest): NextResponse {
  // get origin from request headers
  const origin = request.headers.get("origin") || "";

  // define allowed origins
  const allowedOrigins = [
    process.env.NEXT_PUBLIC_URL,
    process.env.NEXT_PUBLIC_BILLIONBYTES_URL,
  ];

  // check if request origin is allowed
  if (allowedOrigins.includes(origin)) {
    // clone response and add CORS headers
    const response = NextResponse.next();
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS",
    );
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization",
    );
    response.headers.set("Access-Control-Allow-Credentials", "true");
    return response;
  }

  // For non-allowed origins, return 403 Forbidden
  return new NextResponse(
    JSON.stringify({ error: "Forbidden: Origin not allowed" }),
    {
      status: 403,
      headers: { "Content-Type": "application/json" },
    },
  );
}

// configure which paths middleware should run on
export const config = {
  matcher: "/api/:path*",
};
