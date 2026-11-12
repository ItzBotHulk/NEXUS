import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateCompanySchema = z.object({
  name: z.string().min(2, "Company name must be at least 2 characters").max(100),
  industry: z.string().min(2).max(100),
  website: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  companySize: z.string().min(1).max(50),
  description: z.string().max(1000).optional(),
  logo: z.string().url("Must be a valid image URL").or(z.literal("")).optional(),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
      include: {
        challenges: {
          select: {
            id: true,
            title: true,
            status: true,
            _count: { select: { participants: true } },
          },
        },
      },
    });

    if (!company) {
      return NextResponse.json({ error: "Company profile not found" }, { status: 404 });
    }

    return NextResponse.json(company);
  } catch (error) {
    console.error("GET company profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });

    if (!company) {
      return NextResponse.json(
        { error: "Only company accounts can update company profiles" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const result = updateCompanySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const { name, industry, website, companySize, description, logo } = result.data;

    const updated = await prisma.company.update({
      where: { id: company.id },
      data: {
        name,
        industry,
        website: website || null,
        companySize,
        description: description || null,
        logo: logo || null,
      },
    });

    return NextResponse.json({
      message: "Company profile updated successfully",
      company: updated,
    });
  } catch (error) {
    console.error("PATCH company profile error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
