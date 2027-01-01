# Devle

A daily word riddle game for developers. Read a short tech riddle, then find the hidden word in 6 guesses.

**[Play Devle](https://devle-gamma.vercel.app)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screens-dark.png">
  <img src="docs/screens-light.png" alt="Three Devle screens on a phone: the landing page, a riddle being guessed, and a solved riddle">
</picture>

## How it works

- **Guessing:** after each guess, green means the right letter in the right place, yellow means the right letter in the wrong place, and grey means the letter isn't in the answer.
- **Clues:** each riddle has two.
- **Today's riddle:** one topic is featured each day and counts towards your streak. Finishing it keeps the streak going, even if you don't solve it.
- **More riddles:** every other topic has a riddle each day too. These count in your stats but not your streak.
- **Difficulty:** Easy, Medium or Hard, each with its own riddle.
- **Sharing:** send friends your result as a grid of coloured dots that doesn't give away the answer.

Everyone playing the same topic and difficulty gets the same riddle that day. New riddles arrive at midnight UTC (5:30 AM in India).

The 11 topics are Data Structures & Algorithms, Database Management, Operating Systems, Computer Networks, System Design, JavaScript, TypeScript, Git, Angular, React and Node.js.

## Tech stack

| Part | Built with |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Backend | Node.js, Express, TypeScript, Zod, JWT sign-in |
| Database | PostgreSQL with Prisma |
| Tests | Vitest, Testing Library, Supertest |
| Hosting | Vercel (frontend), Render (backend), Supabase (database) |

## Project structure

This is one repository using npm workspaces.

```text
frontend/          The game itself
  src/screens/       Landing, sign in, today, game and profile
  src/components/    Board, keyboard, clues, results
  src/state/         Sign-in, player data and the current game
backend/           The API
  src/modules/       auth, users, topics, challenges, games, streaks, statistics
  prisma/            Database schema, migrations and seeding
packages/engine/   Word-checking rules shared by both
docs/              Images for this README
```

Guesses are checked on the server. The answer is only sent to the browser once the game is over.

## Run it locally

You need Node.js 22.22.2 or newer (22.x), or 24.15 or newer (24.x), and Docker for the database.

1. Install everything and start PostgreSQL:

   ```bash
   git clone https://github.com/RushithaM/Devle.git
   cd Devle
   npm install
   docker compose up -d
   ```

2. Create the backend settings. The example file already matches the Docker database. Change `JWT_SECRET` to a long random string.

   ```bash
   cp backend/.env.example backend/.env
   ```

3. Build the shared engine and set up the database:

   ```bash
   npm run build:engine
   npm run prisma:generate --workspace=backend
   npm run prisma:deploy --workspace=backend
   ```

4. [Add some riddles](#add-riddles), then load them:

   ```bash
   npm run seed --workspace=backend
   ```

5. Start the backend and the frontend in two terminals:

   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

Open http://localhost:5173. The frontend passes API calls on to the backend at port 4000.

## Add riddles

Riddles and their answers live in the database, not in this repository, so nobody can look them up here. A fresh database has topics but no riddles.

To add some, create JSON files in `backend/prisma/content/local/`, which Git ignores. Each file holds a list:

```json
[
  {
    "id": "js-debug-medium",
    "topicId": "javascript",
    "difficulty": "MEDIUM",
    "question": "Doing this is mostly asking your own code why it lied to you.",
    "answer": "DEBUG",
    "hint1": "Ducks are said to help.",
    "hint2": "Breakpoints are made for it.",
    "explanation": "Debugging is finding out why a program behaves differently from what you expected.",
    "relatedConcepts": ["Breakpoint", "Stack trace"],
    "interviewTip": "Reproduce the problem first, then change one thing at a time.",
    "tags": ["tools"]
  }
]
```

- `answer` must be one word using only the letters A to Z.
- `difficulty` is `EASY`, `MEDIUM` or `HARD`.
- `topicId` must match an id in [`topics.ts`](backend/prisma/content/topics.ts).
- `interviewTip` is optional.

Run `npm run seed --workspace=backend` to load them. Running it again updates riddles with the same `id`. Add at least one riddle for every topic and difficulty, because a topic with none can't be played at that level.

To back up the riddles in a database to the same folder, run `npm run content:export`.

## Settings

**Backend** (`backend/.env`)

| Name | Required | What it does |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Signs sign-in tokens. Keep it long, random and private. |
| `JWT_EXPIRES_IN` | No | How long a sign-in lasts. Default `30d`. |
| `CORS_ORIGIN` | In production | Site addresses allowed to call the API, separated by commas. Default `http://localhost:5173`. |
| `PORT` | No | Default `4000` |
| `TEST_DATABASE_URL` | For tests | A separate database that tests can wipe |

**Frontend** (`frontend/.env`)

| Name | Required | What it does |
|---|---|---|
| `VITE_API_URL` | In production | Address of the backend. Leave empty when running locally. |

## Tests

> [!WARNING]
> The backend tests delete everything in the database they use. Always set `TEST_DATABASE_URL`. Without it, they use `DATABASE_URL`.

Docker creates an empty `devle_test` database for you. Set up its tables once:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/devle_test?schema=public" npm run prisma:deploy --workspace=backend
```

Then run every test:

```bash
npm test
```

## API

All routes start with `/api`. Everything except register, log in, log out and topics needs an `Authorization: Bearer <token>` header.

| Method | Route | What it does |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Sign in |
| POST | `/auth/logout` | Sign out |
| GET | `/auth/me` | The signed-in player |
| GET | `/users/me` | Profile, preferences, streak and stats |
| GET | `/users/me/statistics` | Stats only |
| GET | `/users/me/streak` | Streak only |
| PATCH | `/users/me/preferences` | Change difficulty or favourite topic |
| POST | `/users/me/migrate-local` | Move progress saved in the browser to the account |
| GET | `/topics` | List topics |
| GET | `/challenges/daily` | Today's riddle, without its answer |
| GET | `/challenges/practice` | A practice riddle, without its answer |
| POST | `/games` | Start or continue a game |
| GET | `/games/:id` | Load a game |
| POST | `/games/:id/guess` | Submit a guess |
| POST | `/games/:id/hint` | Reveal the next clue |

`GET /health`, without `/api`, shows whether the server is running.

## Deployment

Pushing to `main` updates the live site:

- **Vercel** builds `frontend/` using [`vercel.json`](frontend/vercel.json).
- **Render** builds the backend and applies any new database migrations when it starts.

The backend runs on Render's free plan, which sleeps after 15 minutes without visitors. The first visit after that can take up to a minute.
