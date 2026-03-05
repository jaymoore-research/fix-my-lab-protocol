export { auth as middleware } from "@/auth";

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - /api/auth/* (NextAuth endpoints)
     * - /_next/*    (Next.js internals)
     * - /favicon.ico, /images/*, etc.
     */
    "/((?!api/auth|auth/verify|auth/error|_next/static|_next/image|favicon.ico).*)",
  ],
};
