# JobPrep Tracker

A job search and interview-prep planner built with the MERN stack (MongoDB, Express, React, Node).

It keeps track of the jobs I want to apply to and the ones I already have, compares each job's required skills with the skills I know, and turns the gaps into a study to-do list.

## Why I built it

When I look for jobs, everything ends up scattered: links in bookmarks, deadlines in my head, and study notes somewhere else. I wanted one place that answers three questions: which job should I apply to next, what do I still need to learn for it, and how ready am I?

## What it does

- **Accounts:** register, log in and log out (JWT). Each user only sees their own data.
- **Jobs:** add, view, edit and delete jobs with company, role, link, location, source, salary range, deadline, description, required skills and notes.
- **Two lists:**
  - *To Apply* shows saved jobs with the soonest deadline first (jobs without a deadline go last).
  - *Applied* shows Applied, Interview, Offer and Rejected jobs, most recently added first, with a status filter.
  - Both have a search box for company or role.
- **Deadline countdown:** "21 days left", turning orange within 7 days and red within 3 days or when expired.
- **Status workflow:** Saved → Applied → Interview → Offer or Rejected. The applied date is filled in automatically the first time a job leaves *Saved*.
- **My Skills:** the skills I already have, each with a level (Beginner, Intermediate, Strong).
- **Skill match:** for each job, which required skills I have, which I'm missing, and a match percentage.
- **Study plan:** one click turns my missing skills into study tasks (it never adds duplicates). I can also add my own tasks with a link, tick them off, and see a progress bar.

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![To Apply](docs/screenshots/02-to-apply.png) |
| ![Applied](docs/screenshots/03-applied.png) | ![Add a job](docs/screenshots/04-add-job.png) |
| ![Job detail, Acme Corp](docs/screenshots/05-job-detail-acme.png) | ![Job detail, Globex](docs/screenshots/06-job-detail-globex.png) |
| ![My Skills](docs/screenshots/07-skills.png) | |

## Tech stack

| Part | What I used |
|---|---|
| Database | MongoDB Atlas with Mongoose |
| Backend | Node.js, Express, JWT, bcryptjs, express-validator |
| Frontend | React (Vite), React Router, Axios, Context API |
| Testing | Node's built-in test runner, plus manual API testing in Thunder Client |
| Tools | VS Code, the Code0 extension, Git and GitHub |

## How it fits together

```
React app (port 5173)  --/api proxy-->  Express API (port 5001)  -->  MongoDB Atlas
```

```
jobprep-tracker/
├── client/                    React frontend
│   └── src/
│       ├── api/               Axios setup, token handling, error messages
│       ├── context/           login state (AuthContext)
│       ├── components/        Navbar, ProtectedRoute, JobCard, JobForm
│       ├── pages/             login/register, job lists, job form, job detail, skills
│       └── utils/             date and progress helpers
├── server/                    Express backend
│   ├── src/
│   │   ├── config/            database connection
│   │   ├── models/            User, Job (with study tasks inside it), Skill
│   │   ├── controllers/       auth, jobs, skills, study tasks
│   │   ├── services/          skillGap.service.js (the matching logic)
│   │   ├── routes/            endpoints and validation rules
│   │   ├── middleware/        auth (JWT), validate, errorHandler
│   │   └── utils/             ApiError, asyncHandler
│   └── tests/                 automated tests
└── docs/                      Code0 log and screenshots
```

A few choices worth explaining:

- **Study tasks live inside the Job document.** Each task belongs to exactly one job and is always loaded with it, so embedding is simpler than a separate collection. Skills are their own collection because they belong to the user and are reused across jobs.
- **The skill matching is a plain function.** `computeSkillGap` takes two lists and returns the result without touching the database, which made it easy to test.
- **Validation happens twice.** The routes give friendly field-by-field messages, and the Mongoose models reject bad data again (for example, a minimum salary higher than the maximum).
- **Every query checks the owner.** Controllers look records up by id and by user, so one user can't read or change another user's data. Someone else's job just returns 404.
- **One error format** for the whole API: `{ success: false, message, errors: [{ field, message }] }`.

## Setup

You need Node.js 20 or newer (I used 22), Git, and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

1. Clone the repo:
   ```
   git clone https://github.com/MeghanaJ-03/jobprep-tracker.git
   cd jobprep-tracker
   ```
2. Install the backend:
   ```
   cd server
   npm install
   ```
3. Create your own `.env` from the example:
   ```
   cp .env.example .env
   ```
   Then fill it in:
   - `MONGO_URI`: your Atlas connection string, with your password and a database name, for example `...mongodb.net/jobprep?appName=Cluster0`
   - `JWT_SECRET`: any long random string. You can generate one with:
     ```
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - In Atlas, add your IP address under **Network Access**, otherwise the server can't connect.
4. Install the frontend:
   ```
   cd ../client
   npm install
   ```

## Running it

Use two terminals:

```
# terminal 1: the API on http://localhost:5001
cd server
npm run dev

# terminal 2: the React app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173, create an account, add a few skills, then add a job with required skills to see the skill match.

(The API uses port 5001 because macOS AirPlay already uses port 5000.)

## API

All routes start with `/api`. Everything except register and login needs an `Authorization: Bearer <token>` header.

| Method | Endpoint | What it does |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Create an account, log in |
| GET | `/auth/me` | Current user |
| GET, POST | `/skills` | List my skills, add one |
| PUT, DELETE | `/skills/:id` | Change or remove a skill |
| GET | `/jobs?status=&search=&sort=` | List my jobs (soonest deadline first by default) |
| POST | `/jobs` | Add a job |
| GET, PUT, DELETE | `/jobs/:id` | Read, update or delete a job |
| PATCH | `/jobs/:id/status` | Change status (sets the applied date) |
| GET | `/jobs/:id/skill-gap` | Matched skills, missing skills, match score |
| POST | `/jobs/:id/generate-tasks` | Create study tasks from missing skills |
| POST | `/jobs/:id/tasks` | Add a study task |
| PATCH, DELETE | `/jobs/:id/tasks/:taskId` | Tick off, edit or remove a task |

## Testing

**Automated:** from the `server` folder, run `npm test`. There are 18 tests and all pass. They cover the skill matching and study-topic logic (capital letters, extra spaces, duplicates, empty and broken input) and the model rules (allowed statuses and skill levels, salary range, date order, required fields).

**Manual API testing:** I tested every endpoint against a real database with Thunder Client.

| Area | What I checked | Result |
|---|---|---|
| Auth | Register a new user | 201, token returned, no password in the response |
| Auth | Register with an email that exists | 409 |
| Auth | Register with a bad name, email and password | 400, one message per field |
| Auth | Log in with the right and the wrong password | 200 and 401 (same message either way) |
| Auth | `/auth/me` without and with a token | 401 and 200 |
| Database | How the password is stored | bcrypt hash (`$2a$...`), never plain text |
| Jobs | Create a full job and a minimal job | 201, skills lowercased and de-duplicated |
| Jobs | List order | soonest deadline first, no deadline last |
| Jobs | Change status | 200, applied date set automatically |
| Jobs | Filter by status and search | correct lists, special characters don't break search |
| Jobs | Empty company, bad link, bad date, bad status | 400 listing all four problems |
| Jobs | Minimum salary above maximum | 400 from the model rule |
| Jobs | Update, delete, delete again | 200, 200, 404 |
| Security | A second user lists, reads and deletes my jobs | 0 jobs, 404, 404 |
| Skills | Add, list, duplicate in different case, bad level, update | 201, 200 (sorted), 409, 400, 200 |
| Skill match | Acme Corp: react and node matched, mongodb and express missing | 50% |
| Study tasks | Generate, then generate again | 2 added, then 0 |
| Study tasks | Add, tick, empty topic, delete, delete again | 201, 200, 400, 200, 404 |

The frontend was checked by hand in the browser (screenshots above).

### Bugs I ran into

- The skill-match function crashed when given `null`, and a skill with no name matched a required skill called "undefined". Code0 pointed these out in a review; I reproduced both and fixed them.
- A task I added by hand, named like a skill (for example "React"), didn't stop "Learn react" from being generated. Fixed.
- MongoDB Atlas blocked my server after my network, and so my IP address, changed.
- A blank page on port 5000, because macOS AirPlay uses it. I moved the API to 5001.

## Known limitations

- The API has no automated tests, only the manual checks above. The automated tests cover the matching logic and the models.
- Skill matching compares exact names, so "node" and "node.js" count as different skills.
- Deadlines are saved as midnight UTC, and the countdown uses the local date.
- The login token is kept in `localStorage`, which is simple but not the safest option. A real product would use httpOnly cookies.
- No password reset, email verification, rate limiting or pagination.
- Atlas network access is set to "allow from anywhere" for convenience while developing. It should be restricted for real use.
- `npm audit` reports 2 moderate issues in `minimatch`, which comes with nodemon. Nodemon is only used in development.
- A study task belongs to one job, so the same topic isn't shared between jobs.

## Ideas for later

A dashboard with counts and upcoming deadlines, sorting jobs by match score, a view of the skills I'm missing most often across all jobs, follow-up reminders, an interview log and a status history.

## How I used Code0

I used the Code0 (CodeZero) VS Code extension mainly to explain and review code while building the backend. Each time, I compared its answer with the real code and tested the claim before changing anything. The full log is in [`docs/code0-log.md`](docs/code0-log.md).

1. **Understanding the User model.** I asked it to explain the password hook, `select: false` and `comparePassword`. The explanation was good, but it called the stored value "plaintext" (it's a bcrypt hash) and said the hook only runs for new records (it runs on every save and checks whether the password changed). I registered a user and checked in Atlas that the password is saved as a hash and never returned by the API.
2. **Why study tasks are embedded in the Job.** It gave a clear comparison of embedding and referencing. I corrected one claim: each embedded task does have its own `_id`, and my task endpoints rely on it. I also noted that "rewrites the whole document" was overstated. I confirmed in the API that tasks sit inside the job.
3. **Reviewing the skill-match function.** It found edge cases: `null` input, a skill without a name matching "undefined", and duplicate study topics. I reproduced each one with `node -e` before touching anything. I disagreed that the duplicate topics were "the real bug", because generating twice was already safe, then made both functions more defensive and re-ran my original check to make sure nothing broke.

## Other AI use

I also used Claude (an AI assistant) for project planning and to learn MERN concepts as a beginner. I used Claude to help write the code and ran and tested everything myself.