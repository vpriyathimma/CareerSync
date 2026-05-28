"use client";

import { useRouter } from "next/navigation";

export default function HeaderLogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-full border border-[var(--panel-ink)] bg-[var(--panel)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition hover:bg-white"
    >
      Log out
    </button>
  );
}
