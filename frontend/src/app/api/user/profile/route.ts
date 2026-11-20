import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userEmail = session?.user?.email || "alex@nexus.dev";

    const backendRes = await fetch("http://localhost:5001/api/user/profile", {
      headers: { "x-user-email": userEmail },
      cache: "no-store",
    });

    if (!backendRes.ok) {
      const err = await backendRes.json().catch(() => ({}));
      return NextResponse.json({ error: err.error || "Failed to load profile" }, { status: backendRes.status });
    }

    const data = await backendRes.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("User profile GET proxy error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userEmail = session?.user?.email || "alex@nexus.dev";

    const body = await req.json();

    const backendRes = await fetch("http://localhost:5001/api/user/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-user-email": userEmail,
      },
      body: JSON.stringify(body),
    });

    if (!backendRes.ok) {
      const err = await backendRes.json().catch(() => ({}));
      return NextResponse.json({ error: err.error || "Failed to update profile" }, { status: backendRes.status });
    }

    const data = await backendRes.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("User profile PUT proxy error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
