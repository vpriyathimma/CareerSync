"use client";

import { useMemo } from "react";
import Reveal from "@/components/Reveal";
import { useRouter } from "next/navigation";
import { type InternshipRecord } from "@/lib/types";

type TrackerDashboardProps = {
  userName: string;
  userEmail: string;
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

export function TrackerDashboard({ userName, userEmail, initialInternships }: TrackerDashboardProps) {
  const router = useRouter();
  const internships = initialInternships;

  const stats = useMemo(() => {
    const applied = internships.filter((item) => item.status === "Applied").length;
    const inProgress = internships.filter((item) => item.status === "Interviewing" || item.status === "Assessment").length;
    const offers = internships.filter((item) => item.status === "Offer").length;
    const reminders = internships.filter((item) => item.reminderDate).length;

    return { applied, inProgress, offers, reminders };
  }, [internships]);

  return (
    <main className="relative min-h-screen py-6">
      <div className="mx-auto w-full site-container flex flex-col gap-8">
        <header className="space-y-2 py-2 text-center">
          <h1 className="editorial-title text-3xl font-semibold text-[var(--fg)] sm:text-4xl">
            Welcome back, {userName}!
          </h1>
          <p className="text-sm text-[var(--muted)]">{userEmail}</p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Tracked roles", internships.length.toString()],
            ["Active pipeline", `${stats.applied + stats.inProgress}`],
            ["Offers", stats.offers.toString()],
            ["Reminders", stats.reminders.toString()],
          ].map(([label, value]) => (
            <Reveal
              key={label}
              className="flex min-h-[170px] flex-col items-center justify-center rounded-[20px] border border-[var(--panel-ink)] bg-[var(--panel)] p-5 text-center"
              rootMargin="-10% 0px"
              threshold={0.05}
            >
              <p className="text-sm text-[var(--muted)]">{label}</p>
              <p className="mt-3 font-[family-name:var(--font-heading)] text-4xl font-semibold text-[var(--fg)]">{value}</p>
            </Reveal>
          ))}
        </section>

        <section className="space-y-7 pt-2">
          <div className="flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => router.push("/dashboard/create")}
              className="rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90"
            >
              Create new application
            </button>
            <button
              type="button"
              onClick={() => router.push("/dashboard/applications")}
              className="rounded-full border border-[var(--panel-ink)] bg-[var(--panel)] px-4 py-3 text-sm font-semibold text-[var(--fg)] transition hover:bg-[var(--accent-soft)]"
            >
              View applications
            </button>
          </div>

          <div className="mx-auto w-full max-w-2xl space-y-4">
            <p className="editorial-label text-center">Reminder queue</p>
            <div className="space-y-3">
              {internships.filter((internship) => internship.reminderDate).slice(0, 6).map((internship) => (
                <div key={internship.id} className="mx-auto w-full max-w-lg rounded-2xl border border-[var(--panel-ink)] bg-[var(--panel)] px-4 py-3">
                  <p className="text-center text-sm font-semibold text-[var(--fg)]">{internship.company}</p>
                  <p className="text-center text-sm text-[var(--muted)]">{formatDate(internship.reminderDate)}</p>
                </div>
              ))}

              {internships.every((internship) => !internship.reminderDate) ? (
                <div className="mx-auto w-full max-w-lg rounded-2xl border border-[var(--panel-ink)] bg-[var(--panel)] px-4 py-5 text-center text-sm text-[var(--muted)]">
                  Add a reminder date to surface follow-ups here.
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}