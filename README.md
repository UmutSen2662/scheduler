# Scheduler

Scheduler is a small web app for planning a METU NCC course schedule and
keeping track of midterm and final exams. Add courses to a weekly grid, keep a
list of course codes, and see how many days are left until each exam. It
installs as a PWA and keeps working offline.

No account needed. Your schedule and settings stay on your device unless you
sign in to sync them.

**[Open the live app](https://scheduler.umutsen.dev)** — works in any modern
browser, installable on desktop and mobile

![Scheduler with a weekly schedule](docs/screenshots/01-schedule.webp)

*The weekly schedule, with a sample week.*

## What it does

- **Builds a weekly schedule.** Click a cell to add a course, section, room,
  and color. The grid starts at 08:40 by default, and Options changes the start
  time and number of rows.
- **Tracks exams for your courses.** Add course codes as tags and the exam
  table filters to those courses. It shows days until each exam, days between
  exams, start time, and classrooms.
- **Keeps working offline.** The app is an installable PWA. The app shell is
  cached, and the last exam list is saved locally, so the schedule and exam
  table still open without a connection.
- **Syncs when you sign in.** Supabase auth is optional. Signing in stores your
  schedule, course codes, and grid options so they follow you to another
  device.
- **Fits the way you use it.** Light and dark themes, a responsive grid, and
  course autocomplete from what is already in your schedule.
- **Imports exam data.** A small Python script loads CET exam exports into
  Supabase. See [Exam importer](#exam-importer).

## Screenshots

![Scheduler exam table](docs/screenshots/02-exams.webp)

*The exam table, filtered to the course codes in the schedule.*

![Adding a course](docs/screenshots/03-add-course.webp)

*Adding a course to a grid cell.*

## How your data works

The schedule, course tags, grid options, and theme live in `localStorage`. The
app reads that state first and renders immediately, so the schedule editor does
not need a network connection.

When you are signed in and online, the schedule, course tags, and grid options
are also written to Supabase. Signing out leaves the local copy in place.

Exam data is different: it is shared rather than per-user. The client fetches
the current list from Supabase and caches the last successful response in
`localStorage`. If the request fails, the cached list is used instead. The
notice under the table shows when the data was last updated.

## Getting started

### What you need

- Node.js 20.19+ or 22.12+
- npm

### Install it

Open the live app and use your browser's Install button, or Add to Home Screen
on mobile. The installed app opens in its own window and keeps working offline.

### Run it locally

```bash
npm install
npm run dev
```

The app opens at http://localhost:5173.

### Build it

```bash
npm run build
npm run preview
```

The production build is written to `dist/`. The frontend is configured in
`src/supabase.svelte.js`.

## Exam importer

The importer is a separate Python script for updating the shared exam table.
It is the supported way to update exam data.

```bash
cd examlist
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # fill in the Supabase credentials
python main.py path/to/exams.csv
```

The input is a CET export with course, date, time, and classroom columns. A
filename containing `final` updates final exams; any other filename updates
midterms. Use a server-side Supabase key for the importer and keep
`examlist/.env` out of version control.

## Database

The app uses five tables in Supabase: `exams`, `exams_update_date`, `course`,
`course_codes`, and `options`.

To set up a fresh project, run [`supabase/schema.sql`](supabase/schema.sql)
first, then [`supabase/rls.sql`](supabase/rls.sql). The schema creates the
tables and the initial exam-update row; the policy file makes exam data
read-only for clients and scopes the per-user tables to `auth.uid()`.

## Development

Common checks:

```bash
npm run build     # Vite build and PWA generation
npm audit         # dependency audit
```

CI runs `npm ci` and `npm run build` on every push to `main` and on pull
requests. A separate, non-blocking job reports high-severity dependency
advisories without failing the build. The workflow is in
[.github/workflows/ci.yml](.github/workflows/ci.yml).

The project does not currently have automated tests. The useful checks are a
clean install, the dependency audit, and a production build.

### Tech stack

- **Frontend:** Svelte 5, Vite
- **PWA:** vite-plugin-pwa, Workbox
- **Auth and data:** Supabase Auth, Postgres
- **Exam ingestion:** Python, Supabase Python client
- **Deployment:** Docker, nginx

## Deployment

The included Dockerfile builds the app with Node 24 and serves the output with
nginx:

```bash
docker build -t scheduler .
docker run --rm -p 8080:80 scheduler
```

Any static host works too. The PWA needs HTTPS in production.

## Not affiliated with METU

Scheduler is an independent student project. It is not affiliated with,
endorsed by, or sponsored by METU or the CET system. Course and exam data comes
from CET exports and may be out of date or incomplete.

## Project status

Scheduler is feature-complete and kept online as a showcase. It is not actively
developed.

## License

MIT © 2026 Umut Şen. See [LICENSE](LICENSE).
