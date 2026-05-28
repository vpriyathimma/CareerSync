import { internshipStatuses, type InternshipDraft, type InternshipStatus } from "./types";

function readText(value: unknown, field: string, allowEmpty = false) {
  if (typeof value !== "string") {
    return { ok: false as const, error: `${field} is required.` };
  }

  const trimmed = value.trim();

  if (!trimmed && !allowEmpty) {
    return { ok: false as const, error: `${field} is required.` };
  }

  return { ok: true as const, value: trimmed };
}

export function parseInternshipPayload(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    return { ok: false as const, error: "Request body must be JSON." };
  }

  const record = payload as Record<string, unknown>;
  const company = readText(record.company, "Company");
  if (!company.ok) {
    return company;
  }

  const role = readText(record.role, "Role");
  if (!role.ok) {
    return role;
  }

  const status = readText(record.status, "Status");
  if (!status.ok) {
    return status;
  }

  if (!internshipStatuses.includes(status.value as InternshipStatus)) {
    return { ok: false as const, error: "Choose a valid status." };
  }

  const notes = readText(record.notes ?? "", "Notes", true);
  if (!notes.ok) {
    return notes;
  }

  const reminder = record.reminderDate;
  let reminderDate: string | null = null;

  if (typeof reminder === "string") {
    const trimmedReminder = reminder.trim();
    if (trimmedReminder) {
      reminderDate = trimmedReminder;
    }
  }

  const data: InternshipDraft = {
    company: company.value,
    role: role.value,
    status: status.value as InternshipStatus,
    notes: notes.value,
    reminderDate,
  };

  return { ok: true as const, data };
}