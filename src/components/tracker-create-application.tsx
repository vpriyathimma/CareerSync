"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { internshipStatuses, type InternshipStatus } from "@/lib/types";

type InternshipFormState = {
  company: string;
  role: string;
  status: InternshipStatus;
  notes: string;
  reminderDate: string;
};

const emptyForm: InternshipFormState = {
  company: "",
  role: "",
  status: "Applied",
  notes: "",
  reminderDate: "",
};

export function TrackerCreateApplication() {
  const router = useRouter();
  const [form, setForm] = useState<InternshipFormState>(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/internships", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to save the internship.");
      }

      setMessage("Application added. Redirecting to your applications...");
      setForm(emptyForm);
      router.push("/dashboard/applications");
      router.refresh();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative min-h-screen py-10">
      <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <header className="mb-6 text-center">
          <h1 className="editorial-title text-3xl font-semibold text-[var(--fg)] sm:text-4xl">NEW APPLICATION</h1>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="rounded-full border border-[var(--panel-ink)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--fg)]"
            >
              Back to dashboard
            </button>
            <button
              type="button"
              onClick={() => router.push("/dashboard/applications")}
              className="rounded-full border border-[var(--panel-ink)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--fg)]"
            >
              View applications
            </button>
          </div>
        </header>

        <section className="rounded-[24px] border border-[var(--panel-ink)] bg-[var(--panel)] p-6 sm:p-7">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <label className="block space-y-2 text-sm font-medium text-[var(--muted)]">
              <span>Company</span>
              <input
                name="company"
                value={form.company}
                onChange={(event) => setForm((current) => ({ ...current, company: event.target.value }))}
                required
                className="block h-12 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-base text-[var(--fg)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                placeholder="OpenAI"
              />
            </label>

            <label className="block space-y-2 text-sm font-medium text-[var(--muted)]">
              <span>Role</span>
              <input
                name="role"
                value={form.role}
                onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                required
                className="block h-12 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-base text-[var(--fg)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                placeholder="Software Engineering Intern"
              />
            </label>

            <label className="block space-y-2 text-sm font-medium text-[var(--muted)]">
              <span>Status</span>
              <select
                name="status"
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as InternshipStatus }))}
                className="block h-12 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-base text-[var(--fg)] outline-none transition focus:border-[var(--accent)]"
              >
                {internshipStatuses.map((status) => (
                  <option key={status} value={status} className="bg-[var(--bg-soft)] text-[var(--fg)]">
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-2 text-sm font-medium text-[var(--muted)]">
              <span>Reminder date</span>
              <input
                name="reminderDate"
                type="date"
                value={form.reminderDate}
                onChange={(event) => setForm((current) => ({ ...current, reminderDate: event.target.value }))}
                className="block h-12 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-base text-[var(--fg)] outline-none transition focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-2 text-sm font-medium text-[var(--muted)]">
              <span>Notes</span>
              <textarea
                name="notes"
                value={form.notes}
                onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                rows={6}
                className="block min-h-[140px] w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 py-3 text-base text-[var(--fg)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                placeholder="Contact name, follow-up plan, interview notes, anything useful."
              />
            </label>

            {error ? (
              <p className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </p>
            ) : null}

            {message ? (
              <p className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                {message}
              </p>
            ) : null}

            <div className="flex justify-center">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-w-[220px] items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? "Saving..." : "Create application"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
