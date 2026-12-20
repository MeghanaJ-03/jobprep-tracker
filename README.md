# JobPrep Tracker

A job search and interview-prep planner built with the MERN stack. It tracks the jobs you want to apply to and the ones you have applied to, compares each job's required skills with the skills you already have, and turns the gaps into a study to-do list.

## The problem it solves

Job searches get scattered across spreadsheets, bookmarks and notes. Deadlines are missed, and preparation is never linked to the specific job it is for. JobPrep Tracker keeps job details, deadlines, required skills and study tasks in one place, and answers three questions: which job should I apply to next, what do I still need to learn for it, and how ready am I?

## Features

- **Accounts:** register, log in and log out with JWT authentication. Every user only ever sees their own data.
- **Jobs:** create, view, edit and delete jobs with company, role, link, location, source, salary range, deadline, description, required skills and notes.
- **Two lists:** *To Apply* (saved jobs, soonest deadline first, jobs without a deadline last) and *Applied* (Applied, Interview, Offer, Rejected; newest first). Status filter and search by company or role.
- **Deadline awareness:** a days-left countdown that turns orange within 7 days and red within 3 days or when expired.
- **Status workflow:** Saved → Applied → Interview → Offer / Rejected. The applied date is recorded automatically the first time a job leaves *Saved*.
- **My Skills:** the skills you already have, each with a level (Beginner, Intermediate, Strong).
- **Skill gap:** for every job, which required skills you have, which you are missing, and a match percentage.
- **Study plan:** missing skills turn into study tasks with one click (no duplicates), plus manual tasks with optional resource links, a done checkbox and a progress bar.

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![To Apply](docs/screenshots/02-to-apply.png) |
| ![Applied](docs/screenshots/03-applied.png) | ![Add a job](docs/screenshots/04-add-job.png) |
| ![Job detail: Acme Corp](docs/screenshots/05-job-detail-acme.png) | ![Job detail: Globex](docs/screenshots/06-job-detail-globex.png) |
| ![My Skills](docs/screenshots/07-skills.png) | |

## Technologies used

| Layer | Technology |
|---|---|
| Database | MongoDB Atlas, Mongoose |
| Backend | Node.js, Express.js, JWT (jsonwebtoken), bcryptjs, express-validator |
| Frontend | React (Vite), React Router, Axios, Context API |
| Testing | Node's built-in test runner; manual API testing with Thunder Client |
| Tools | VS Code, Code0 (CodeZero) extension, Git and GitHub |

## Architecture

```
React (Vite, port 5173)  --/api proxy-->  Express API (port 5001)  --Mongoose-->  MongoDB Atlas
```

```
jobprep-tracker/
├── client/                      React frontend
│   └── src/
│       ├── api/                 Axios instance, token handling, error messages
│       ├── context/             AuthContext (login state)
│       ├── components/          Navbar, ProtectedRoute, JobCard, JobForm
│       ├── pages/               AuthPage, JobListPage, JobFormPage, JobDetailPage, SkillsPage
│       └── utils/               date and progress helpers
├── server/                      Express backend
│   ├── src/
│   │   ├── config/              database connection
│   │   ├── models/              User, Job (with embedded study tasks), Skill
│   │   ├── controllers/         auth, job, skill, study task logic
│   │   ├── services/            skillGap.service.js (pure matching logic)
│   │   ├── routes/              route definitions and validation rules
│   │   ├── middleware/          auth (JWT), validate, errorHandler
│   │   └── utils/               ApiError, asyncHandler
│   └── tests/                   automated tests
└── docs/                        Code0 log and screenshots
```

**Design decisions**

- **Embedded study tasks.** Study tasks live inside the Job document, because each belongs to exactly one job and is always loaded with it. Skills are a separate collection because they belong to the user and are reused across jobs.
- **Skill matching is a pure function.** `computeSkillGap` takes two lists and returns an answer without touching the database, which makes it easy to test.
- **Layered validation.** express-validator gives friendly, field-level messages at the route; Mongoose rules in the models guarantee bad data never reaches the database (for example, minimum salary cannot exceed maximum).
- **Ownership on every query.** Controllers look records up by id *and* user id, so one user can never read or change another user's data. A foreign record returns 404, so its existence is not revealed.
- **Consistent errors.** One error handler returns `{ success: false, message, errors: [{ field, message }] }`.

## Setup and installation

**Prerequisites:** Node.js 18 or newer, Git, and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

1. Clone the repository:
   ```
   git clone https://github.com/MeghanaJ-03/jobprep-tracker.git
   cd jobprep-tracker
   ```
2. Install the backend:
   ```
   cd server
   npm install
   ```
3. Create `server/.env` from the example and fill in your values:
   ```
   cp .env.example .env
   ```
   - `MONGO_URI`: your Atlas connection string, with your password and a database name, e.g. `...mongodb.net/jobprep?appName=Cluster0`
   - `JWT_SECRET`: a long random string. Generate one with:
     ```
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - In Atlas, add your IP address under **Network Access** so the server can connect.
4. Install the frontend:
   ```
   cd ../client
   npm install
   ```

## Running the application

Use two terminals.

```
# terminal 1: API on http://localhost:5001
cd server
npm run dev

# terminal 2: React app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173, create an account, add a few skills, then add a job with required skills to see the skill gap. (Port 5001 is used because macOS AirPlay occupies port 5000.)

## API summary

All routes are prefixed with `/api`. Everything except register and login needs `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Create an account / log in |
| GET | `/auth/me` | Current user |
| GET, POST | `/skills` | List / add skills |
| PUT, DELETE | `/skills/:id` | Update / delete a skill |
| GET | `/jobs?status=&search=&sort=` | List jobs (soonest deadline first by default) |
| POST | `/jobs` | Create a job |
| GET, PUT, DELETE | `/jobs/:id` | Read / update / delete a job |
| PATCH | `/jobs/:id/status` | Change status (sets applied date) |
| GET | `/jobs/:id/skill-gap` | Matched skills, missing skills, match score |
| POST | `/jobs/:id/generate-tasks` | Create study tasks from missing skills (no duplicates) |
| POST | `/jobs/:id/tasks` | Add a study task |
| PATCH, DELETE | `/jobs/:id/tasks/:taskId` | Tick done / edit / delete a task |

## Testing

**Automated** (from `server/`):

```
npm test
```

These tests cover the skill-gap and study-topic logic (case and whitespace handling, duplicates, empty and malformed input) and the model validation rules (status values, salary range, date order, required fields).

**Manual API testing with Thunder Client.** Every endpoint was exercised against a real MongoDB database:

| Area | Check | Result |
|---|---|---|
| Auth | Register new user | 201, token returned, no password in response |
| Auth | Duplicate email | 409 |
| Auth | Invalid name, email and password | 400 with one message per field |
| Auth | Login correct / wrong password | 200 / 401 (same message whether email or password is wrong) |
| Auth | `/auth/me` without / with token | 401 / 200 |
| Database | Stored password | bcrypt hash (`$2a$...`), never plain text |
| Jobs | Create full and minimal job | 201; skills lowercased and de-duplicated |
| Jobs | List order | soonest deadline first, no deadline last |
| Jobs | Status change | 200; applied date set automatically |
| Jobs | Filter by status, search by company or role | correct lists; special characters in search do not crash |
| Jobs | Invalid data (empty company, bad URL, bad date, bad status) | 400 listing all four errors |
| Jobs | Salary min above max | 400 from the model rule |
| Jobs | Update, delete, delete again | 200, 200, 404 |
| Security | Second user lists / reads / deletes first user's jobs | 0 results / 404 / 404 |
| Skills | Add, list sorted, duplicate ignoring case, invalid level, update | 201, 200, 409, 400, 200 |
| Skill gap | Acme Corp (react, node matched; mongodb, express missing) | 50% |
| Study tasks | Generate, generate again | 2 added, then 0 added |
| Study tasks | Add, tick done, empty topic, delete, delete again | 201, 200, 400, 200, 404 |
| Frontend | Login, both job lists, add job, job detail, skills page | verified in the browser |

**Bugs found and fixed**

- The skill-gap function crashed on `null` input, and a skill without a name matched a required skill called "undefined". Found during a Code0 review, reproduced, and fixed.
- A manually added task named like a skill (for example "React") did not stop "Learn react" from being generated. Fixed.
- Atlas blocked the server after my network (and so my IP address) changed. Fixed by updating the Network Access list.
- macOS AirPlay occupies port 5000, which gave a blank page. Fixed by moving the API to port 5001.

## Known limitations

- There are no automated API or integration tests. Endpoints were verified manually (table above), and the automated tests cover pure logic and model validation.
- Skill matching compares exact names. Synonyms such as "node" and "node.js" or "react" and "reactjs" are treated as different skills.
- Deadlines are stored as midnight UTC, and the countdown is calculated from the local date.
- The JWT is kept in `localStorage`, which is simple but exposed to XSS. Production use would prefer httpOnly cookies.
- No password reset, email verification, rate limiting or pagination.
- Atlas network access is set to "allow from anywhere" for development convenience. Restrict it for real use.
- `npm audit` reports 2 moderate issues in `minimatch`, a dependency of nodemon. It is a development-only tool and is not used in production.
- A study task is tied to one job; the same topic is not shared across jobs.

## Future improvements

Dashboard with counts and upcoming deadlines, sorting jobs by match score, an overview of the most frequently missing skills across all jobs, follow-up reminders, an interview rounds log and a status history timeline.

## AI development experience: Code0

I used the **Code0 (CodeZero) VS Code extension** as a code reviewer and explainer while building the backend. The full log, including the exact prompts and what I checked, is in [`docs/code0-log.md`](docs/code0-log.md). In every case I compared Code0's answer with the real code and tested the claim myself before changing anything.

1. **Understanding the User model.** I asked Code0 to explain the password hook, `select: false` and `comparePassword`. It explained all three well, but called the stored value "plaintext" (it is a bcrypt hash) and said the hook only runs for new records (it runs on every save, guarded by `isModified`). I verified the real behaviour by registering a user and checking in MongoDB Atlas that the password is stored as a hash and never returned by the API.
2. **Why study tasks are embedded in the Job document.** Code0 produced a clear embedding-versus-reference comparison. I corrected its claim that embedding avoids per-task ids (each embedded task has its own `_id`, which my task endpoints rely on) and noted that its "rewrites the whole document" point was overstated. I confirmed in the API that tasks sit inside the job document.
3. **Reviewing the skill-gap function.** Code0 found edge cases (null input, a nameless skill matching "undefined", and duplicate study topics). I reproduced each one with `node -e` commands before touching the code, disagreed that the duplicate-topic case was "the real bug" because generating twice was already safe, then hardened both functions and re-ran my original check to confirm nothing regressed.

I also used Claude (an AI assistant) for project planning and to learn MERN concepts as a beginner. The code was written and tested step by step, and I can explain each part.