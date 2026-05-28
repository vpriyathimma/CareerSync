import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getCurrentUserFromSession, removeInternship, SESSION_COOKIE_NAME, updateInternship } from "@/lib/store";
import { parseInternshipPayload } from "@/lib/validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const cookieStore = await cookies();
  const user = await getCurrentUserFromSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const payload = parseInternshipPayload(await request.json().catch(() => null));

  if (!payload.ok) {
    return NextResponse.json({ error: payload.error }, { status: 400 });
  }

  const internship = await updateInternship(user.id, id, payload.data);

  if (!internship) {
    return NextResponse.json({ error: "Internship not found." }, { status: 404 });
  }

  return NextResponse.json({ internship });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const cookieStore = await cookies();
  const user = await getCurrentUserFromSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await removeInternship(user.id, id);

  if (!deleted) {
    return NextResponse.json({ error: "Internship not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}