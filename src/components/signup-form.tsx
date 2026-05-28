"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });

    setPending(false);

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Sign up failed.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="rounded-[24px] border border-[var(--panel-ink)] bg-[var(--panel)] p-6 text-center sm:p-8">
      <div className="mb-8 space-y-3">
        <h1 className="editorial-title text-3xl font-semibold text-[var(--fg)] sm:text-4xl">
          Sign up
        </h1>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="block space-y-2 text-left text-sm font-medium text-[var(--muted)]">
          <span>Name</span>
          <input
            name="name"
            type="text"
            required
            className="block h-12 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-base text-[var(--fg)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            placeholder="Your name"
          />
        </label>

        <label className="block space-y-2 text-left text-sm font-medium text-[var(--muted)]">
          <span>Email</span>
          <input
            name="email"
            type="email"
            required
            className="block h-12 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-base text-[var(--fg)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            placeholder="you@example.com"
          />
        </label>

        <label className="block space-y-2 text-left text-sm font-medium text-[var(--muted)]">
          <span>Password</span>
          <input
            name="password"
            type="password"
            required
            className="block h-12 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-base text-[var(--fg)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            placeholder="Create a password"
          />
        </label>

        {error ? (
          <p className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Creating account..." : "Sign up"}
        </button>

        <div className="pt-2 text-center text-sm text-[var(--muted)]">
          <Link href="/login" className="underline underline-offset-4 transition hover:text-[var(--fg)]">
            Already have an account? Log in
          </Link>
        </div>
      </form>
    </div>
  );
}
