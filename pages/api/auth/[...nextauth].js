import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import {
  EMAIL_COLLATION,
  LOCK_MINUTES,
  LOGIN_FAILED,
  LOGIN_LOCKED,
  MAX_FAILED_LOGINS,
  hashPassword,
  normalizeEmail,
  verifyPassword,
} from "@/utils/auth";

/* compared against when the email is unknown, so both cases take the same time */
const dummyHash = hashPassword("not-a-real-password");

async function authorizeWithPassword(credentials) {
  const email = normalizeEmail(credentials?.email);
  const password = String(credentials?.password ?? "");
  if (!email || !password) throw new Error(LOGIN_FAILED);

  await dbConnect();
  const user = await User.findOne({ email })
    .collation(EMAIL_COLLATION)
    .select("+email +passwordHash +failedLogins +lockedUntil");

  if (!user?.passwordHash) {
    await verifyPassword(password, await dummyHash);
    throw new Error(LOGIN_FAILED);
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new Error(LOGIN_LOCKED);
  }

  const isValid = await verifyPassword(password, user.passwordHash);

  if (!isValid) {
    const failedLogins = (user.failedLogins ?? 0) + 1;
    const locked = failedLogins >= MAX_FAILED_LOGINS;
    await User.updateOne(
      { _id: user._id },
      locked
        ? {
            $set: {
              failedLogins: 0,
              lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60 * 1000),
            },
          }
        : { $set: { failedLogins } }
    );
    throw new Error(locked ? LOGIN_LOCKED : LOGIN_FAILED);
  }

  if (user.failedLogins || user.lockedUntil) {
    await User.updateOne(
      { _id: user._id },
      { $unset: { failedLogins: "", lockedUntil: "" } }
    );
  }

  return { id: user._id.toString(), name: user.name, email: user.email };
}

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "E-Mail und Passwort",
      credentials: {
        email: { label: "E-Mail", type: "email" },
        password: { label: "Passwort", type: "password" },
      },
      authorize: authorizeWithPassword,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  // the session lives in a signed cookie (JWT); the user is loaded per request
  session: { strategy: "jwt" },
  pages: { signIn: "/loginpage" },

  callbacks: {
    // token.sub is the user id, set by NextAuth on sign-in
    async session({ session, token }) {
      await dbConnect();
      const user = await User.findById(token.sub).select("+email").lean();
      if (!user) return { ...session, user: undefined };

      return {
        ...session,
        user: {
          id: token.sub,
          name: user.name,
          email: user.email,
          image: user.image ?? null,
          friends: user.friends ?? [],
          friendRequests: user.friendRequests ?? [],
        },
      };
    },
  },
};

export default NextAuth(authOptions);
