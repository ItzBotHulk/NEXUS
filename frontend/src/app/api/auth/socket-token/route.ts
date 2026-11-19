import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string; name?: string; email?: string; role?: string } | undefined;

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        username: user.name,
        role: user.role || "USER",
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    return NextResponse.json({ token });
  } catch (error) {
    console.error("Failed to mint socket token:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
