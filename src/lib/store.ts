import "server-only";

import crypto from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  type InternshipDraft,
  type InternshipRecord,
  type SafeUser,
  SESSION_COOKIE_NAME,
  type SessionRecord,
  type StoreData,
  type UserRecord,
} from "./types";

const STORE_PATH = path.join(process.cwd(), "data", "store.json");
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

const defaultStore: StoreData = {
  users: [
    {
      id: "user_demo",
      name: "CareerSync User",
      email: DEMO_EMAIL,
      passwordHash: hashPassword(DEMO_PASSWORD),
    },
  ],
  sessions: [],
  internships: [],
};

let queue: Promise<void> = Promise.resolve();

function hashPassword(password: string, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, 120_000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, passwordHash: string) {
  const [salt, storedHash] = passwordHash.split(":");

  if (!salt || !storedHash) {
    return false;
  }

  const attemptedHash = crypto.pbkdf2Sync(password, salt, 120_000, 64, "sha512").toString("hex");

  return crypto.timingSafeEqual(Buffer.from(storedHash, "hex"), Buffer.from(attemptedHash, "hex"));
}

async function ensureStoreFile() {
  await mkdir(path.dirname(STORE_PATH), { recursive: true });

  try {
    await readFile(STORE_PATH, "utf8");
  } catch {
    await writeFile(STORE_PATH, JSON.stringify(defaultStore, null, 2), "utf8");
  }
}

async function loadStore(): Promise<StoreData> {
  await ensureStoreFile();
  const raw = await readFile(STORE_PATH, "utf8");
  const parsed = JSON.parse(raw) as Partial<StoreData>;

  return {
    users: Array.isArray(parsed.users) ? (parsed.users as UserRecord[]) : [...defaultStore.users],
    sessions: Array.isArray(parsed.sessions) ? (parsed.sessions as SessionRecord[]) : [],
    internships: Array.isArray(parsed.internships) ? (parsed.internships as InternshipRecord[]) : [],
  };
}

async function saveStore(store: StoreData) {
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

async function mutateStore<T>(mutator: (store: StoreData) => Promise<T> | T) {
  const next = queue.then(async () => {
    const store = await loadStore();
    const result = await mutator(store);
    await saveStore(store);
    return result;
  });

  queue = next.then(() => undefined, () => undefined);

  return next;
}

function sanitizeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
  };
}

function createSessionToken() {
  return crypto.randomBytes(32).toString("hex");
}

export async function authenticateUser(email: string, password: string) {
  const store = await loadStore();
  const user = store.users.find((candidate) => candidate.email.toLowerCase() === email.toLowerCase());

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null;
  }

  return sanitizeUser(user);
}

export async function createUser(name: string, email: string, password: string) {
  return mutateStore((store) => {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = store.users.find((candidate) => candidate.email.toLowerCase() === normalizedEmail);

    if (existingUser) {
      return null;
    }

    const user: UserRecord = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
    };

    store.users.push(user);

    return sanitizeUser(user);
  });
}

export async function createSession(userId: string) {
  const token = createSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

  await mutateStore((store) => {
    store.sessions = store.sessions.filter((session) => session.userId !== userId);
    store.sessions.push({ token, userId, expiresAt });
  });

  return { token, expiresAt };
}

export async function deleteSession(token: string) {
  await mutateStore((store) => {
    store.sessions = store.sessions.filter((session) => session.token !== token);
  });
}

export async function getUserBySessionToken(token: string) {
  const store = await loadStore();
  const session = store.sessions.find((item) => item.token === token);

  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    return null;
  }

  const user = store.users.find((candidate) => candidate.id === session.userId);

  return user ? sanitizeUser(user) : null;
}

export async function listInternships(userId: string) {
  const store = await loadStore();

  return store.internships
    .filter((internship) => internship.userId === userId)
    .sort((left, right) => {
      const reminderLeft = left.reminderDate ?? "9999-12-31";
      const reminderRight = right.reminderDate ?? "9999-12-31";

      if (reminderLeft !== reminderRight) {
        return reminderLeft.localeCompare(reminderRight);
      }

      return right.updatedAt.localeCompare(left.updatedAt);
    });
}

export async function createInternship(userId: string, draft: InternshipDraft) {
  return mutateStore((store) => {
    const now = new Date().toISOString();
    const internship: InternshipRecord = {
      id: crypto.randomUUID(),
      userId,
      company: draft.company,
      role: draft.role,
      status: draft.status,
      notes: draft.notes,
      reminderDate: draft.reminderDate,
      appliedDate: now.slice(0, 10),
      createdAt: now,
      updatedAt: now,
    };

    store.internships.unshift(internship);
    return internship;
  });
}

export async function updateInternship(userId: string, internshipId: string, draft: InternshipDraft) {
  return mutateStore((store) => {
    const internship = store.internships.find(
      (candidate) => candidate.id === internshipId && candidate.userId === userId,
    );

    if (!internship) {
      return null;
    }

    internship.company = draft.company;
    internship.role = draft.role;
    internship.status = draft.status;
    internship.notes = draft.notes;
    internship.reminderDate = draft.reminderDate;
    internship.updatedAt = new Date().toISOString();

    return internship;
  });
}

export async function removeInternship(userId: string, internshipId: string) {
  return mutateStore((store) => {
    const before = store.internships.length;

    store.internships = store.internships.filter(
      (candidate) => candidate.id !== internshipId || candidate.userId !== userId,
    );

    return store.internships.length !== before;
  });
}

export async function getCurrentUserFromSession(token: string | undefined) {
  if (!token) {
    return null;
  }

  return getUserBySessionToken(token);
}

export { SESSION_COOKIE_NAME };