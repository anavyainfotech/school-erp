# School ERP

School ERP is a Next.js application that stores school, student, admission, and faculty records in Turso (libSQL).

## Configure the database

Copy `.env.example` to `.env.local` and set:

- `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` from your Turso database.
- `AUTH_SECRET` to a private random value. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

The application does not silently fall back to a local database. A database URL and authentication secret are required.

Apply the current schema to the configured database:

```bash
npm run db:push
```

For future schema edits, update `src/lib/turso/schema.ts`, run `npm run db:generate`, then review and apply the resulting migration.

## Provision the first school administrator

Login does not create demo schools or users. Set a temporary password in your shell and run:

```bash
$env:SCHOOL_ADMIN_PASSWORD = "choose-a-strong-password"
node scripts/provision-school-user.mjs <school-id> <school-name> <admin-email> <admin-full-name>
Remove-Item Env:SCHOOL_ADMIN_PASSWORD
```

The school ID is the same identifier users enter on the login screen. The script creates the school if needed and stores a bcrypt password hash for the admin account.

## Run locally

```bash
npm install
npm run dev
```

The student directory, admission applications, faculty directory, school branding, and dashboard summaries use the authenticated school's database records. Fee collections, attendance history, leave requests, circulars, exams, and timetable records are not backed by database tables yet and are shown as unavailable or empty instead of displaying sample records.
