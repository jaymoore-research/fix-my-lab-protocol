import NextAuth from "next-auth";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";

const ALLOWED_DOMAIN = "ukdri.ac.uk";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [MicrosoftEntraID],
  callbacks: {
    signIn({ profile }) {
      const email = profile?.email || profile?.preferred_username || "";
      if (typeof email === "string" && email.endsWith(`@${ALLOWED_DOMAIN}`)) {
        return true;
      }
      return false;
    },
    session({ session }) {
      return session;
    },
  },
  pages: {
    error: "/auth/error",
  },
});
