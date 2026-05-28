# Internship Tracker

Internship tracking app with:

- application tracking
- status updates
- notes and reminders
- login/logout flow
- CRUD-friendly API routes for automation

## Demo access

- Email: demo@tracker.app
- Password: demo1234

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 for the landing page, then sign in and use the dashboard.

## Selenium automation tests

Selenium covers the main end-to-end internship flow.

```bash
npm run test:e2e
```

Coverage:

- UI flow: demo login, create internship, verify, delete
- Auth API: missing fields, invalid credentials, duplicate signup
- Internship API auth rules: unauthorized GET/POST/PATCH/DELETE
- Internship API validation: missing company, invalid status
- Internship API CRUD: create, list, update, delete, logout/session invalidation

Commands:

```bash
# run tests assuming app is already running
npm run test:selenium

# run in headed browser mode
npm run test:selenium:headed
```

## Playwright automation tests

Playwright is available as an additional browser E2E layer.

```bash
# run Playwright tests (app already running)
npm run test:playwright

# run Playwright in headed mode
npm run test:playwright:headed

# start app + run Playwright tests
npm run test:playwright:e2e
```

## Pytest automation (resume-ready)

Python pytest coverage includes:

- Selenium WebDriver UI smoke tests
- API testing with requests
- smoke test markers for quick checks

Commands:

```bash
# run full pytest suite (server already running)
npm run test:pytest

# run smoke-only pytest checks
npm run test:pytest:smoke

# start app + run smoke-only pytest checks
npm run test:pytest:smoke:e2e

# start app + run full pytest suite
npm run test:pytest:e2e
```

## Data storage

Local data is stored in data/store.json inside this project. Removing that file resets the demo account and all internship entries.
