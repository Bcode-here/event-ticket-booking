# bvent: Event Ticket Booking System

A full-stack event ticket booking app, built as a TDD kata. Users register, log in, search upcoming events, book tickets and cancel bookings. Admins add, edit and delete events and add seats.

**Stack:** Node.js, TypeScript, Express, Prisma, SQLite, JWT, React, Vite, Tailwind CSS, Vitest, Supertest.

## Screenshots

| Login | Upcoming events |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Events](docs/screenshots/events.png) |

| My Bookings | Admin |
|---|---|
| ![My Bookings](docs/screenshots/bookings.png) | ![Admin](docs/screenshots/admin.png) |

## Setup

Requires Node.js 22 or newer and Git.

### Backend
```bash
cd backend
npm install
cp .env.example .env     # on Windows PowerShell: copy .env.example .env
```
Open `.env` and set `JWT_SECRET` to a long random string. Then:
```bash
npx prisma migrate dev
npx tsx src/seed.ts      # optional sample events
npm run dev              # API on http://localhost:3000
```

### Frontend
```bash
cd frontend
npm install
npm run dev              # app on http://localhost:5173
```
The frontend sends `/api` requests to the backend through the Vite proxy, so run both.

### Make a user an admin
Register in the app first, then:
```bash
cd backend
npx tsx src/makeAdmin.ts you@example.com
```
Sign out and sign in again, because the role is stored in your login token.

## Tests

```bash
cd backend
npm test
```

40 tests pass across 8 files. The full results and the coverage table are in [TEST_REPORT.txt](TEST_REPORT.txt). The tests use their own `test.db`, so they never touch development data.

## API

| Method | Path | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/events, /api/events/search | Logged in |
| POST | /api/events | Admin |
| PUT, DELETE | /api/events/:id | Admin |
| POST | /api/events/:id/add-seats | Admin |
| POST | /api/events/:id/book | Logged in |
| GET | /api/bookings/me | Logged in |
| POST | /api/bookings/:id/cancel | Booking owner |

## Business rules covered by tests

- Event codes are unique (adding or updating a duplicate returns 409).
- Ticket count must be a whole number of at least 1 and no more than the seats available; invalid requests leave the seats unchanged.
- Past events cannot be booked.
- Each booking stores the user, event, tickets, total price (price at booking time × tickets), booking time and status.
- Only the booking owner can cancel, only before the event starts, and only once. Cancelling returns the seats.

## Design decisions

- Seats are reduced inside a database transaction that checks enough seats remain, so two people cannot buy the last seat.
- Cancelling updates the booking only if it is still confirmed, so seats are returned once.
- Passwords are stored as bcrypt hashes.
- Deleting an event also deletes its bookings.
- The admin tab is hidden for normal users, but the API enforces the rule with a 403.
- Prices are whole rupees stored as integers, to avoid rounding problems.
- Login tokens expire after 1 hour. Login gives the same error for a wrong email or password.
- SQLite is used as a real file-based database, to keep local setup simple.
- The UI follows a design I generated in Google Stitch, with categories limited to concert, conference, sports and theatre.

## My AI Usage

**Tools used:** Claude (chat), Google Stitch (UI design).

**How I used them:**
- I used Claude to plan the project and then to work in small TDD steps: a failing test first, then the code to pass it. I pasted the code, ran the tests myself, and committed the red and green steps.
- I used Google Stitch to generate screen designs, then Claude helped turn them into React and Tailwind code that works with my API.
- When something failed, I sent Claude a screenshot of the error and tested its fix.
- Commits where AI helped have a `Co-authored-by` line. My full chat history is in the `prompts/` folder.

**Reflection:** AI made me much faster at the parts I would have struggled to start, like setting up the test database, writing the booking transaction, and turning the Stitch design into React and Tailwind. Working in small red-green steps taught me to write a test first and let it fail before writing code, and it made each change easy to check. AI did not remove the need to understand what was happening. I created a file in the wrong folder, which caused 54 TypeScript errors, and I had to work out why by reading the file path. I also pasted a test config into the frontend's config file by mistake, and I misread "Cannot reach the server" until I realised my backend had stopped. Fixing these helped me learn how the project folders fit together. The main concepts I learned were how a database transaction stops two users from booking the last seat, how a JWT carries a user's role, and why passwords are stored as hashes. Next time I would check which folder I am in before creating files, run the tests more often, and try writing more of the first version of the code myself before asking AI.