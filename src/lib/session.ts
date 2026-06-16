import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { getUserById } from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "learnsphere-default-jwt-secret-key-1234";

export async function getSessionUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("ls-session")?.value;
    if (!token) return null;

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    if (!decoded || !decoded.userId) return null;

    return await getUserById(decoded.userId);
  } catch (e) {
    return null;
  }
}

export function signSessionToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
}
