import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { createUser, getUserByEmail, initDatabase } from "@/lib/db";
import { signSessionToken } from "@/lib/session";

export async function POST(req: Request) {
  try {
    await initDatabase();
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = `u-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    const user = await createUser({
      id: userId,
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      createdAt: new Date().toISOString(),
    });

    const token = signSessionToken(user.id);
    const cookieStore = await cookies();
    cookieStore.set("ls-session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (e) {
    console.error("Registration error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
