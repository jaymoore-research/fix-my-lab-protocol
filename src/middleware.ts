import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/auth";

export async function middleware(_request: NextRequest) {
  // Auth disabled — magic link verification removed for now
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/auth|auth/verify|auth/error|_next/static|_next/image|favicon.ico).*)",
  ],
};
