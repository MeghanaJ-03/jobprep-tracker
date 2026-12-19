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

## Entry 2: (not done yet)

## Entry 3: (not done yet)