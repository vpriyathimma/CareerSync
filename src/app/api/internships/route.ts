import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createInternship, getCurrentUserFromSession, listInternships, SESSION_COOKIE_NAME } from "@/lib/store";
import { parseInternshipPayload } from "@/lib/validation";

export async function GET() {
  const cookieStore = await cookies();
  const user = await getCurrentUserFromSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const internships = await listInternships(user.id);
  return NextResponse.json({ internships });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = await getCurrentUserFromSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = parseInternshipPayload(await request.json().catch(() => null));

  if (!payload.ok) {
    return NextResponse.json({ error: payload.error }, { status: 400 });
  }

  const internship = await createInternship(user.id, payload.data);
  return NextResponse.json({ internship }, { status: 201 });
}