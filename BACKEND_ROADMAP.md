# Backend & Automation Roadmap (School ERP)

## 1. Auto-Timetable & Auto-Substitution (Proxy)
- **Auto-Timetable Generation**: Generate clash-free Mon–Sat schedules from `Subjects` (assigned teacher + weekly periods).
- **Auto-Substitution**: When a teacher is on approved leave or misses biometric check-in by cutoff time (e.g., 8:15 AM), automatically find a free teacher from the timetable (prioritizing same subject/class), assign as substitute, and notify via Teacher Dashboard / WhatsApp.

## 2. Anti-Fraud Fee Collection Controls
- **Server-Side Timestamp**: Always set receipt `created_at = NOW()` on the server; never accept backdated dates from the client.
- **Sequential Receipt Numbers**: Auto-increment receipt numbers in DB (`RCP-YYYY-XXXX`).
- **Immutable Receipts**: Disallow editing/deleting receipts; support Admin-approved Void/Reversal only.
- **Daily Cash Closing Lock**: End-of-day cash reconciliation lock.

## 3. Biometric Attendance Integration
- **Cloud Push / ADMS Endpoint**: `POST /api/biometric/punch` to receive `userId`, `timestamp`, and `deviceId` in real time.

## 4. WhatsApp Business API Auto-Reminders
- **Cron / Scheduled Jobs**: Trigger approved templates automatically (2 days before due date, on due date, and 2 days after due date).
