# Smart QR-Based Access Control and Attendance Management System

This repository now contains a complete full-stack starter for your university project.

Selected stack used in code:
- Frontend: React + Vite + Tailwind CSS + JavaScript
- Backend: Node.js + Express.js
- Database: PostgreSQL
- QR: `qrcode` (generation) + `html5-qrcode` (scanner)

## 1) Project Folder Structure

```text
QR_access_control/
	src/
		components/
			Navbar.jsx
		lib/
			api.js
		pages/
			HomePage.jsx
			RegistrationPage.jsx
			CardPage.jsx
			ScannerPage.jsx
			DashboardPage.jsx
			ReportsPage.jsx
		App.jsx
		index.css
		main.jsx
	server/
		db/
			schema.sql
		src/
			config/
				db.js
			controllers/
				userController.js
				scanController.js
				reportController.js
			routes/
				userRoutes.js
				scanRoutes.js
				reportRoutes.js
			app.js
			server.js
		.env.example
		package.json
	.env.example
```

## 2) Backend Setup (Node.js + Express)

Run backend:

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Backend base URL: `http://localhost:4000/api`

## 3) Database Design (PostgreSQL)

Schema file: `server/db/schema.sql`

Main tables:
- `users`: profile + card + notification settings
- `user_qr_codes`: active QR token/payload/image per user
- `access_logs`: entry/exit scans with timestamp and gate

Initialize DB:

```sql
-- Run in PostgreSQL
CREATE DATABASE qr_access_control;
\c qr_access_control;
\i server/db/schema.sql;
```

## 4) API Routes Implemented

All implemented in `server/src/routes/*` and `server/src/controllers/*`.

1. User registration
- `POST /api/users/register`

2. QR code generation / retrieval
- `GET /api/users/:id/qr`
- `POST /api/users/:id/qr/regenerate`
- `GET /api/users/:id/card`

3. QR scan verification
- `POST /api/scans/verify`

4. Entry/Exit logging
- Auto logged inside scan verification route based on previous state

5. Dashboard and preferences
- `GET /api/users/:id/dashboard`
- `PATCH /api/users/:id/preferences`

6. Reports
- `GET /api/reports/attendance?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`

## 5) Frontend Pages Implemented

1. Registration page: `/register`
2. QR card display page: `/card`
3. QR scanner page: `/scanner`
4. User dashboard page: `/dashboard`
5. Attendance reports page: `/reports`

## 6) Code Examples (Fetch API)

From `src/lib/api.js`:

```js
export async function registerUser(input) {
	return request("/users/register", {
		method: "POST",
		body: JSON.stringify(input),
	});
}

export async function verifyScan(qrRawText, gateName) {
	return request("/scans/verify", {
		method: "POST",
		body: JSON.stringify({ qrRawText, gateName }),
	});
}
```

## 7) Frontend to Backend Communication

Configured via:
- `VITE_API_BASE_URL` in root `.env`
- Central API client in `src/lib/api.js`

Create root env file:

```bash
cp .env.example .env
```

## 8) Attendance Report Generation

Backend route:
- `GET /api/reports/attendance`

It groups logs by user and date and returns:
- first entry time
- last exit time
- total scans

Frontend report UI:
- `src/pages/ReportsPage.jsx`

## 9) Run Full System

Terminal 1 (backend):

```bash
cd server
npm run dev
```

Terminal 2 (frontend):

```bash
npm install
npm run dev
```

Open: `http://localhost:5173`

## 10) Suggested Improvements

1. Add authentication (JWT + role-based access control).
2. Store user photos in object storage (S3/Azure Blob/Cloudinary) instead of URL text.
3. Add anti-passback rules (disallow repeated entry without exit).
4. Add email/SMS scheduler for daily/weekly/monthly summaries.
5. Add export endpoints for CSV/PDF attendance reports.
6. Add gate device management and multi-gate analytics.
7. Add automated tests for controllers and routes.

## Notes

- Your prompt mentioned both PostgreSQL and MySQL; this implementation is PostgreSQL-based (as requested in your opening line).
- If you want MySQL instead, the same API structure can be migrated by replacing `pg` queries with MySQL driver/ORM queries.
