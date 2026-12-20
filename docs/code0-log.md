# Code0 Development Log

This log records how I used the Code0 (CodeZero) VS Code extension while
building JobPrep Tracker, what I checked myself, and what I did with the results.

## Setup

- Installed the CodeZero AI IDE extension in VS Code and signed in.
- My first question failed with "OpenRouter is not connected". I connected
  OpenRouter from CodeZero's settings and asked again, and it worked.

## Entry 1: Understanding the User model

**Task:** Asked Code0 to explain server/src/models/User.js for a beginner:
the pre('save') hook, why the password field has select: false, and what
comparePassword does. I told it not to change any files.

**How it helped:** It gave a clear, beginner-friendly explanation of all three
parts. The pre-save hook hashes the password with bcrypt, select: false hides
a field from normal query results, and comparePassword checks a typed
password against the stored hash.

**What I verified:** I compared its answer with the real file and found two
inaccuracies:
1. It called the protected value a "plaintext password". The stored value is
   a bcrypt hash, so select: false hides the hash.
2. It said the hook runs for new records. It runs before every save, and the
   isModified('password') check stops it from re-hashing unchanged passwords.

I then tested it for real. I registered a test user with Thunder Client and
looked in MongoDB Atlas: the password field was a hash starting with $2a$,
not the password I typed. The API response contained no password field either.

**Outcome:** I understood why the login code must use .select('+password'),
and I kept the correct version of the explanation in my own notes.

## Entry 2: Why study tasks are embedded in the Job model

**Task:** Asked Code0 why studyTasks is embedded in the Job document instead of being a separate collection, and what the trade-offs are. I told it not to change any files.

**How it helped:** It gave a clear comparison table of embedding versus a
separate collection (single query and atomic writes versus the 16 MB limit and harder cross-job searching), and correctly concluded that embedding fits because each job has only a few tasks that belong to it.

**What I verified:** I compared its answer with the actual code and data.
- It said embedding avoids "extra _id overhead per task". That is not true
  here: Mongoose gives each embedded task its own _id, and my task endpoints
  will use that _id to find a task.
- It said updating one task rewrites the whole job document. That is
  overstated, because MongoDB can update a single array element in place.
- I confirmed in Thunder Client that a job returned by the API contains a
  studyTasks array inside the job document.

**Outcome:** I kept the embedded design. I noted that the "reusable study
topics" idea on my stretch list would need a different design, because shared tasks are a case for a separate collection.

## Entry 3: Reviewing the skill-gap function

**Task:** Asked Code0 to review skillGap.service.js for edge cases and bugs,
without changing files.

**How it helped:** It found several robustness problems I hadn't considered:
null input crashes computeSkillGap, a skill without a name becomes the text
"undefined", and the study-topic dedup doesn't recognise a manual task like
"React" as covering "Learn react".

**What I verified:** I reproduced each claim with node -e commands before
changing anything. The null crash and the "undefined" mismatch were real, but
neither can happen today because Mongoose always returns arrays and the models
require names. I disagreed that the dedup issue was "the real bug": generating
tasks twice already produced no duplicates; the gap only affects manually named
tasks, so I treated it as a design choice.

**Outcome:** I hardened both functions to ignore bad input, made a task named
exactly like the skill count as covering it, and re-ran the original check
(still 2 of 3 = 67%) to confirm nothing regressed.