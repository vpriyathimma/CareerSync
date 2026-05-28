"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { internshipStatuses, type InternshipRecord, type InternshipStatus } from "@/lib/types";

type TrackerApplicationsProps = {
  initialInternships: InternshipRecord[];
};

function formatDate(value: string | null) {
  if (!value) {
    return "No reminder set";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function statusTone(_status: InternshipStatus) {
  return "inline-flex items-center border-l-2 border-[var(--panel-ink)] pl-2 text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]";
}

type EditFormState = {
  company: string;
  role: string;
  status: InternshipStatus;
  notes: string;
  reminderDate: string;
};

const emptyEditForm: EditFormState = {
  company: "",
  role: "",
  status: "Applied",
  notes: "",
  reminderDate: "",
};

export function TrackerApplications({ initialInternships }: TrackerApplicationsProps) {
  const router = useRouter();
  const [internships, setInternships] = useState(initialInternships);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditFormState>(emptyEditForm);
  const [savingEdit, setSavingEdit] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refreshInternships() {
    const response = await fetch("/api/internships", { cache: "no-store" });

    if (!response.ok) {
      throw new Error("Could not refresh internships.");
    }

    const payload = (await response.json()) as { internships: InternshipRecord[] };
    setInternships(payload.internships);
  }

  async function handleDelete(internshipId: string) {
    const internship = internships.find((item) => item.id === internshipId);

    if (!internship || !window.confirm(`Delete ${internship.company} from your tracker?`)) {
      return;
    }

    setDeletingId(internshipId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/internships/${internshipId}`, { method: "DELETE" });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to delete the internship.");
      }

      await refreshInternships();
      setMessage("Application deleted.");
      router.refresh();
    } catch (deletionError) {
      setError(deletionError instanceof Error ? deletionError.message : "Something went wrong.");
    } finally {
      setDeletingId(null);
    }
  }

  function startEdit(internship: InternshipRecord) {
    setEditingId(internship.id);
    setEditForm({
      company: internship.company,
      role: internship.role,
      status: internship.status,
      notes: internship.notes,
      reminderDate: internship.reminderDate ?? "",
    });
    setError("");
    setMessage("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm(emptyEditForm);
  }

  async function saveEdit() {
    if (!editingId) {
      return;
    }

    setSavingEdit(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/internships/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editForm),
      });

      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to update the internship.");
      }

      await refreshInternships();
      setMessage("Application updated.");
      cancelEdit();
      router.refresh();
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Something went wrong.");
    } finally {
      setSavingEdit(false);
    }
  }

  return (
    <main className="relative min-h-screen py-10">
      <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <header className="mb-6 text-center">
          <h1 className="editorial-title text-3xl font-semibold text-[var(--fg)] sm:text-4xl">APPLICATIONS</h1>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => router.push("/dashboard/create")}
              className="rounded-full border border-[var(--panel-ink)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--fg)]"
            >
              Create new application
            </button>
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="rounded-full border border-[var(--panel-ink)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--fg)]"
            >
              Back to dashboard
            </button>
          </div>
        </header>

        <section className="space-y-4 rounded-[24px] border border-[var(--panel-ink)] bg-[var(--panel)] p-6 sm:p-7">
        {error ? (
          <p className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700">{error}</p>
        ) : null}

        {message ? (
          <p className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700">{message}</p>
        ) : null}

        {editingId ? (
          <section className="space-y-4 rounded-[18px] border border-[var(--panel-ink)] bg-[var(--bg-soft)] p-5">
            <h2 className="text-lg font-semibold text-[var(--fg)]">Edit application</h2>
            <label className="block space-y-2 text-sm font-medium text-[var(--muted)]">
              <span>Company</span>
              <input
                name="company"
                value={editForm.company}
                onChange={(event) => setEditForm((current) => ({ ...current, company: event.target.value }))}
                className="block h-11 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-[var(--fg)] outline-none"
              />
            </label>

            <label className="block space-y-2 text-sm font-medium text-[var(--muted)]">
              <span>Role</span>
              <input
                name="role"
                value={editForm.role}
                onChange={(event) => setEditForm((current) => ({ ...current, role: event.target.value }))}
                className="block h-11 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-[var(--fg)] outline-none"
              />
            </label>

            <label className="block space-y-2 text-sm font-medium text-[var(--muted)]">
              <span>Status</span>
              <select
                name="status"
                value={editForm.status}
                onChange={(event) => setEditForm((current) => ({ ...current, status: event.target.value as InternshipStatus }))}
                className="block h-11 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-[var(--fg)] outline-none"
              >
                {internshipStatuses.map((status) => (
                  <option key={status} value={status}>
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
                value={editForm.reminderDate}
                onChange={(event) => setEditForm((current) => ({ ...current, reminderDate: event.target.value }))}
                className="block h-11 w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 text-[var(--fg)] outline-none"
              />
            </label>

            <label className="block space-y-2 text-sm font-medium text-[var(--muted)]">
              <span>Notes</span>
              <textarea
                name="notes"
                value={editForm.notes}
                onChange={(event) => setEditForm((current) => ({ ...current, notes: event.target.value }))}
                rows={4}
                className="block w-full rounded-xl border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-4 py-3 text-[var(--fg)] outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={saveEdit}
                disabled={savingEdit}
                className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90 disabled:opacity-60"
              >
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-full border border-[var(--panel-ink)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--fg)]"
              >
                Cancel
              </button>
            </div>
          </section>
        ) : null}

        {internships.length === 0 ? (
          <section className="rounded-[18px] border border-[var(--panel-ink)] bg-[var(--bg-soft)] px-5 py-10 text-center text-[var(--muted)]">
            No applications yet. Use Create new application to add your first one.
          </section>
        ) : (
          <section className="space-y-4">
            {internships.map((internship) => (
              <article
                key={internship.id}
                className="rounded-[18px] border border-[var(--panel-ink)] bg-[var(--bg-soft)] p-5 transition"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-xl font-semibold text-[var(--fg)]">{internship.company}</h2>
                      <span className={statusTone(internship.status)}>
                        {internship.status}
                      </span>
                    </div>
                    <p className="text-base text-[var(--muted)]">{internship.role}</p>
                    <div className="grid gap-2 text-sm text-[var(--muted)] sm:grid-cols-2">
                      <p>Applied: {internship.appliedDate}</p>
                      <p>Reminder: {formatDate(internship.reminderDate)}</p>
                    </div>
                    <p className="max-w-3xl whitespace-pre-wrap text-sm leading-6 text-[var(--muted)]">
                      {internship.notes || "No notes yet."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 md:justify-end">
                    <button
                      type="button"
                      onClick={() => startEdit(internship)}
                      className="px-1 py-1 text-sm font-medium text-[var(--muted)] transition-colors duration-150 hover:text-[var(--fg)]"
                    >
                      Edit
                    </button>
                    <span className="text-[var(--panel-ink)]">|</span>
                    <button
                      type="button"
                      onClick={() => handleDelete(internship.id)}
                      disabled={deletingId === internship.id}
                      className="px-1 py-1 text-sm font-medium text-[var(--muted)] transition-colors duration-150 hover:text-[var(--fg)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingId === internship.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
        </section>
      </div>
    </main>
  );
}
