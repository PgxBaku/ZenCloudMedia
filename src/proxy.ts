import { NextResponse, type NextRequest } from "next/server";
import {
  isNextFrameworkRequest,
  mergeVaryHeader,
  negotiateGuestbookFormat,
} from "./app/lib/accept-negotiation";

export function proxy(request: NextRequest) {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    return NextResponse.next();
  }

  // Never intercept Next.js App Router RSC/prefetch navigations.
  if (isNextFrameworkRequest(request.headers)) {
    return NextResponse.next();
  }

  const decision = negotiateGuestbookFormat(request.headers.get("accept"));

  if (decision === "plain") {
    const url = request.nextUrl.clone();
    url.pathname = "/guestbook/text";
    const response = NextResponse.rewrite(url);
    response.headers.set(
      "Vary",
      mergeVaryHeader(response.headers.get("vary"), "Accept"),
    );
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  if (decision === "none") {
    return new NextResponse(
      "406 Not Acceptable: /guestbook serves text/html or text/plain (use /api/guestbook for JSON).\n",
      {
        status: 406,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          Vary: "Accept",
          "Cache-Control": "no-store",
        },
      },
    );
  }

  const response = NextResponse.next();
  response.headers.set(
    "Vary",
    mergeVaryHeader(response.headers.get("vary"), "Accept"),
  );
  return response;
}

export const config = {
  matcher: [
    {
      source: "/guestbook",
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "next-router-state-tree" },
        { type: "header", key: "next-router-segment-prefetch" },
        { type: "query", key: "_rsc" },
      ],
    },
  ],
};
