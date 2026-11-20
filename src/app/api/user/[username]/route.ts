import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const session = await getServerSession(authOptions);
    const userEmail = session?.user?.email || "";

    const backendRes = await fetch(
      `http://localhost:5001/api/user/public/${encodeURIComponent(username)}`,
      {
        headers: { "x-user-email": userEmail },
        cache: "no-store",
      }
    );

    if (!backendRes.ok) {
      if (backendRes.status === 404) {
        return NextResponse.json(
          { error: `User @${username} was not found on CodeQuest.` },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: "Failed to load developer profile" },
        { status: backendRes.status }
      );
    }

    const data = await backendRes.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Public profile API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
