import "server-only";

import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "./types";
import { getCurrentUserFromSession } from "./store";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  return getCurrentUserFromSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}