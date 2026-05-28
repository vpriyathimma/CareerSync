import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";

const BASE_URL = process.env.SELENIUM_BASE_URL ?? "http://localhost:3000";
const SESSION_COOKIE_NAME = "internship_tracker_session";

async function requestJson(path, { method = "GET", body, cookie } = {}) {
  const headers = { Accept: "application/json" };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (cookie) {
    headers.Cookie = cookie;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const json = await response.json().catch(() => null);

  return {
    status: response.status,
    json,
    setCookie: response.headers.get("set-cookie") ?? "",
  };
}

function extractSessionCookie(setCookieHeader) {
  const match = setCookieHeader.match(new RegExp(`${SESSION_COOKIE_NAME}=[^;]+`));
  return match?.[0] ?? "";
}

async function loginDemoAndGetCookie() {
  const login = await requestJson("/api/auth/login", {
    method: "POST",
    body: {
      email: "demo@tracker.app",
      password: "demo1234",
    },
  });

  assert.equal(login.status, 200);
  const cookie = extractSessionCookie(login.setCookie);
  assert.ok(cookie.length > 0, "Expected login to set a session cookie");

  return cookie;
}

test("auth endpoints reject invalid credentials and bad payloads", { timeout: 60000 }, async () => {
  const missingLogin = await requestJson("/api/auth/login", {
    method: "POST",
    body: {},
  });
  assert.equal(missingLogin.status, 400);
  assert.equal(missingLogin.json?.error, "Email and password are required.");

  const invalidLogin = await requestJson("/api/auth/login", {
    method: "POST",
    body: {
      email: "demo@tracker.app",
      password: "wrong-password",
    },
  });
  assert.equal(invalidLogin.status, 401);
  assert.equal(invalidLogin.json?.error, "Invalid credentials.");

  const missingSignup = await requestJson("/api/auth/signup", {
    method: "POST",
    body: {},
  });
  assert.equal(missingSignup.status, 400);
  assert.equal(missingSignup.json?.error, "Name, email, and password are required.");

  const duplicateSignup = await requestJson("/api/auth/signup", {
    method: "POST",
    body: {
      name: "Duplicate Demo",
      email: "demo@tracker.app",
      password: "anything123",
    },
  });
  assert.equal(duplicateSignup.status, 409);
  assert.equal(duplicateSignup.json?.error, "An account with that email already exists.");
});

test("internship endpoints enforce unauthorized and validation rules", { timeout: 60000 }, async () => {
  const unauthorizedList = await requestJson("/api/internships");
  assert.equal(unauthorizedList.status, 401);

  const unauthorizedCreate = await requestJson("/api/internships", {
    method: "POST",
    body: {
      company: "NoAuth Co",
      role: "Intern",
      status: "Applied",
      notes: "",
      reminderDate: null,
    },
  });
  assert.equal(unauthorizedCreate.status, 401);

  const randomId = crypto.randomUUID();
  const unauthorizedPatch = await requestJson(`/api/internships/${randomId}`, {
    method: "PATCH",
    body: {
      company: "NoAuth Co",
      role: "Intern",
      status: "Applied",
      notes: "",
      reminderDate: null,
    },
  });
  assert.equal(unauthorizedPatch.status, 401);

  const unauthorizedDelete = await requestJson(`/api/internships/${randomId}`, {
    method: "DELETE",
  });
  assert.equal(unauthorizedDelete.status, 401);

  const cookie = await loginDemoAndGetCookie();

  const invalidCompany = await requestJson("/api/internships", {
    method: "POST",
    cookie,
    body: {
      company: "",
      role: "Intern",
      status: "Applied",
      notes: "",
      reminderDate: null,
    },
  });
  assert.equal(invalidCompany.status, 400);
  assert.equal(invalidCompany.json?.error, "Company is required.");

  const invalidStatus = await requestJson("/api/internships", {
    method: "POST",
    cookie,
    body: {
      company: "Validation Co",
      role: "Intern",
      status: "NotARealStatus",
      notes: "",
      reminderDate: null,
    },
  });
  assert.equal(invalidStatus.status, 400);
  assert.equal(invalidStatus.json?.error, "Choose a valid status.");

  const notFoundPatch = await requestJson(`/api/internships/${randomId}`, {
    method: "PATCH",
    cookie,
    body: {
      company: "Missing Co",
      role: "Missing Role",
      status: "Applied",
      notes: "",
      reminderDate: null,
    },
  });
  assert.equal(notFoundPatch.status, 404);
  assert.equal(notFoundPatch.json?.error, "Internship not found.");

  const notFoundDelete = await requestJson(`/api/internships/${randomId}`, {
    method: "DELETE",
    cookie,
  });
  assert.equal(notFoundDelete.status, 404);
  assert.equal(notFoundDelete.json?.error, "Internship not found.");
});

test("authenticated user can create, list, update, delete internship and logout", { timeout: 60000 }, async () => {
  const cookie = await loginDemoAndGetCookie();
  const suffix = `${Date.now()}`;

  const create = await requestJson("/api/internships", {
    method: "POST",
    cookie,
    body: {
      company: `API Test Co ${suffix}`,
      role: `Backend Intern ${suffix}`,
      status: "Applied",
      notes: "Created by API automation test",
      reminderDate: null,
    },
  });
  assert.equal(create.status, 201);
  assert.ok(create.json?.internship?.id);

  const internshipId = create.json.internship.id;

  const listAfterCreate = await requestJson("/api/internships", { cookie });
  assert.equal(listAfterCreate.status, 200);
  assert.ok(
    listAfterCreate.json?.internships?.some((item) => item.id === internshipId),
    "Expected created internship to appear in list",
  );

  const update = await requestJson(`/api/internships/${internshipId}`, {
    method: "PATCH",
    cookie,
    body: {
      company: `API Test Co ${suffix}`,
      role: `Backend Intern ${suffix}`,
      status: "Offer",
      notes: "Updated by API automation test",
      reminderDate: "2030-01-01",
    },
  });
  assert.equal(update.status, 200);
  assert.equal(update.json?.internship?.status, "Offer");
  assert.equal(update.json?.internship?.reminderDate, "2030-01-01");

  const remove = await requestJson(`/api/internships/${internshipId}`, {
    method: "DELETE",
    cookie,
  });
  assert.equal(remove.status, 200);

  const listAfterDelete = await requestJson("/api/internships", { cookie });
  assert.equal(listAfterDelete.status, 200);
  assert.ok(
    listAfterDelete.json?.internships?.every((item) => item.id !== internshipId),
    "Expected deleted internship to be absent from list",
  );

  const logout = await requestJson("/api/auth/logout", {
    method: "POST",
    cookie,
  });
  assert.equal(logout.status, 200);

  const listAfterLogout = await requestJson("/api/internships", { cookie });
  assert.equal(listAfterLogout.status, 401);
});
