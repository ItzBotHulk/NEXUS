import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    newUser: "/register",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing email or password");
        }

        const backendUrl =
          process.env.NEXT_PUBLIC_API_URL ||
          process.env.BACKEND_URL ||
          "https://nexus-wblh.onrender.com";

        // 1. If backend URL is provided (e.g. Render production), authenticate against Render API
        if (backendUrl) {
          try {
            const res = await fetch(`${backendUrl}/api/auth/login`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: credentials.email,
                password: credentials.password,
              }),
            });
            const data = await res.json();
            if (res.ok && data.user) {
              return {
                id: data.user.id,
                email: data.user.email,
                name: data.user.username,
                image: data.user.image,
                role: data.user.role,
                companyId: data.user.company?.id,
                companyName: data.user.company?.name,
              };
            }
          } catch (err) {
            console.error("Backend auth error, falling back to local prisma:", err);
          }
        }

        // 2. Fallback to local prisma (local development)
        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
            include: { profile: true, company: true },
          });

          if (!user || !user.passwordHash) {
            throw new Error("Invalid email or password");
          }

          const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
          if (!isValid) {
            throw new Error("Invalid email or password");
          }

          return {
            id: user.id,
            email: user.email,
            name: user.username,
            image: user.image || user.profile?.avatar,
            role: user.role,
            companyId: user.company?.id,
            companyName: user.company?.name,
          };
        } catch (e: any) {
          throw new Error(e.message || "Invalid email or password");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
        token.companyId = (user as { companyId?: string }).companyId;
        token.companyName = (user as { companyName?: string }).companyName;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const u = session.user as Record<string, unknown>;
        u.id = token.id as string;
        u.role = token.role as string;
        u.companyId = token.companyId as string | undefined;
        u.companyName = token.companyName as string | undefined;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345",
};
