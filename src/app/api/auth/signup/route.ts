import { NextResponse } from "next/server";
import { createSession, createUser, SESSION_COOKIE_NAME } from "@/lib/store";

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as {
    name?: string;
    email?: string;
    password?: string;
  } | null;

  const name = payload?.name?.trim() ?? "";
  const email = payload?.email?.trim() ?? "";
  const password = payload?.password ?? "";

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Name, email, and password are required." }, { status: 400 });
  }

  const user = await createUser(name, email, password);

  if (!user) {
    return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
  }

  const session = await createSession(user.id);
  const response = NextResponse.json({ user });

  response.cookies.set(SESSION_COOKIE_NAME, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(session.expiresAt),
  });

  return response;
}