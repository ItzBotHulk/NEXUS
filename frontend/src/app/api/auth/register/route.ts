import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const registerSchema = z
  .object({
    role: z.enum(["USER", "COMPANY"]).default("USER"),
    username: z.string().min(3, "Username must be at least 3 characters").max(30),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    companyName: z.string().optional(),
    website: z.string().optional(),
    industry: z.string().optional(),
    companySize: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.role === "COMPANY" && (!data.companyName || data.companyName.trim().length < 2)) {
        return false;
      }
      return true;
    },
    {
      message: "Company name is required for company accounts",
      path: ["companyName"],
    }
  );

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const backendUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.BACKEND_URL ||
      "https://nexus-wblh.onrender.com";
    if (backendUrl && !backendUrl.includes("localhost:3000")) {
      try {
        const backendRes = await fetch(`${backendUrl}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const backendData = await backendRes.json();
        return NextResponse.json(backendData, { status: backendRes.status });
      } catch (err) {
        console.error("Failed to forward register to Render backend:", err);
      }
    }

    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { role, username, email, password, companyName, website, industry, companySize } =
      result.data;

    // Check existing email or username
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email or username already exists" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let companySlug = "";
    if (role === "COMPANY" && companyName) {
      const baseSlug = companyName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      companySlug = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;
    }

    const newUser = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        role: role || "USER",
        profile: {
          create: {
            bio:
              role === "COMPANY"
                ? `${companyName} Hiring & Engineering Team on CodeQuest.`
                : "Competitive Coder on CodeQuest.",
            currentRank: "BRONZE",
            rating: 1200,
          },
        },
        ...(role === "COMPANY" && companyName
          ? {
              company: {
                create: {
                  name: companyName,
                  slug: companySlug,
                  website: website || "",
                  industry: industry || "Technology",
                  companySize: companySize || "11-50",
                  planTier: "FREE",
                  challengeCredits: 1, // 1 complimentary challenge host credit
                  isVerified: false,
                },
              },
            }
          : {}),
      },
      include: {
        profile: true,
        company: true,
      },
    });

    return NextResponse.json(
      {
        message: "User registered successfully",
        user: {
          id: newUser.id,
          email: newUser.email,
          username: newUser.username,
          role: newUser.role,
          company: newUser.company || null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
