import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/auth";

export async function middleware(request: NextRequest) {
  // Skip auth entirely in development
  if (process.env.NODE_ENV === "development") {
    return NextResponse.next();
  }
  // In production, use NextAuth session check
  return (auth as unknown as (req: NextRequest) => Promise<NextResponse>)(request);
}

export const config = {
  matcher: [
    "/((?!api/auth|auth/verify|auth/error|_next/static|_next/image|favicon.ico).*)",
  ],
};
