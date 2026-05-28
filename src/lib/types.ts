export const internshipStatuses = [
  "Applied",
  "Interviewing",
  "Assessment",
  "Offer",
  "Rejected",
  "Withdrawn",
] as const;

export type InternshipStatus = (typeof internshipStatuses)[number];

export const DEMO_EMAIL = "demo@tracker.app";
export const DEMO_PASSWORD = "demo1234";
export const SESSION_COOKIE_NAME = "internship_tracker_session";

export type SafeUser = {
  id: string;
  email: string;
  name: string;
};

export type UserRecord = SafeUser & {
  passwordHash: string;
};

export type SessionRecord = {
  token: string;
  userId: string;
  expiresAt: string;
};

export type InternshipRecord = {
  id: string;
  userId: string;
  company: string;
  role: string;
  status: InternshipStatus;
  notes: string;
  reminderDate: string | null;
  appliedDate: string;
  createdAt: string;
  updatedAt: string;
};

export type StoreData = {
  users: UserRecord[];
  sessions: SessionRecord[];
  internships: InternshipRecord[];
};

export type InternshipDraft = {
  company: string;
  role: string;
  status: InternshipStatus;
  notes: string;
  reminderDate: string | null;
};