# PlaceMate AI

A personal placement and productivity companion for students. It will bring job opportunities, applications,
learning resources, habits, revision and coding progress into one place.

**Status: Phase 6 (Interview preparation).** These work: accounts, profile editing, opportunities, the application
tracker, the Learning Library, the Revision Planner, the Habit Tracker, Coding Progress, Interview Prep, and a dashboard
with real data.

- **Learning Library:** save links to videos, articles, documentation, tutorials and courses. Only the link is stored,
  never the content.
- **Revision Planner:** give a topic a date, see what is upcoming or overdue, reschedule it, and mark it as revised.
- **Habit Tracker:** complete daily habits in one click or log the time spent, set a daily study goal, and see streaks,
  weekly progress and a calendar. Earlier dates can be corrected; future dates cannot be filled in.
- **Coding Progress:** your own GitHub repositories and recent public activity, and your LeetCode solved counts. See
  [Coding Progress](#coding-progress).
- **Interview Prep:** a checklist on each application, common technical topics to add to the Revision Planner, and one page
  with your upcoming interviews and your reusable answers to HR questions.

## Requirements

- Node.js 22.12 or newer
- MongoDB, either running locally or on [MongoDB Atlas](https://www.mongodb.com/atlas)

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` in the project root (skip this if you already have a `.env`), then fill it in:

| Variable | What it is |
| --- | --- |
| `PORT` | Backend port. Default 5000. |
| `MONGODB_URI` | Local: `mongodb://127.0.0.1:27017/placemate_ai`. Atlas: copy it from **Connect > Drivers** and add `/placemate_ai` before any `?`. |
| `JWT_SECRET` | Long random string that signs logins. The command to generate one is in `.env.example`. |
| `CLIENT_URL` | Frontend address. Default `http://localhost:5173`. |
| `NODE_ENV` | `development` or `production`. |
| `ALLOW_REGISTRATION` | Optional `true` or `false`. See below. |

With Atlas, also add your IP address under **Network Access**.

Phases 2 to 6 need no new settings or packages. MongoDB creates each collection (`opportunities`, `applications`,
`resources`, `revisions`, `habits`, `habitrecords`, `codingprofiles`,
`interviewanswers`) and its indexes when the server starts.

## Run

```bash
npm run dev          # backend and frontend together
npm run dev:server   # backend only, http://localhost:5000
npm run dev:client   # frontend only, http://localhost:5173
```

Open http://localhost:5173.

## Test

```bash
npm test             # API tests, needs MongoDB running locally
npm run build        # production build of the frontend
```

The tests create temporary databases named `placemate_test_...` and delete them afterwards.
Set `TEST_MONGODB_URI` (without a database name) to use a different MongoDB server.

## API

| Method | Path | Login needed | Purpose |
| --- | --- | --- | --- |
| GET | `/api/v1/health` | No | Server and database status, reported separately |
| POST | `/api/v1/auth/register` | No | Create an account: `name`, `email`, `password` |
| POST | `/api/v1/auth/login` | No | Log in: `email`, `password` |
| GET | `/api/v1/auth/me` | Yes | The logged-in user |
| PUT | `/api/v1/profile` | Yes | Save your name and profile |
| GET | `/api/v1/opportunities` | Yes | List your opportunities, with search and filters |
| POST | `/api/v1/opportunities` | Yes | Add one |
| GET | `/api/v1/opportunities/options` | Yes | Short list for menus: id, company, title |
| GET, PUT, DELETE | `/api/v1/opportunities/:id` | Yes | View, replace or delete one |
| PATCH | `/api/v1/opportunities/:id/bookmark` | Yes | `{ "bookmarked": true }` |
| GET | `/api/v1/applications` | Yes | List your applications, with a count for each status |
| POST | `/api/v1/applications` | Yes | Add one |
| GET, PUT, DELETE | `/api/v1/applications/:id` | Yes | View, replace or delete one |
| PATCH | `/api/v1/applications/:id/status` | Yes | `{ "status": "Interview" }` |
| POST | `/api/v1/applications/:id/prep` | Yes | Add to its interview checklist: `{ "items": ["Research the company"] }` |
| PATCH, DELETE | `/api/v1/applications/:id/prep/:itemId` | Yes | Tick an item, `{ "done": true }`, or remove it |
| GET | `/api/v1/resources` | Yes | List your learning resources, with search, filters and sorting |
| POST | `/api/v1/resources` | Yes | Add one |
| GET | `/api/v1/resources/topics` | Yes | The topics you have used |
| GET, PUT, DELETE | `/api/v1/resources/:id` | Yes | View, replace or delete one |
| PATCH | `/api/v1/resources/:id/status` | Yes | `{ "status": "Completed", "today": "YYYY-MM-DD" }` |
| GET | `/api/v1/revisions` | Yes | List your revision topics, with a count for each view |
| POST | `/api/v1/revisions` | Yes | Add one |
| POST | `/api/v1/revisions/bulk` | Yes | Add up to 10 at once: `subject`, `topics` (list), `revisionDate` |
| GET | `/api/v1/revisions/subjects` | Yes | The subjects you have used |
| GET | `/api/v1/revisions/topics` | Yes | The names of all your topics |
| GET, PUT, DELETE | `/api/v1/revisions/:id` | Yes | View, replace or delete one |
| PATCH | `/api/v1/revisions/:id/status` | Yes | `{ "status": "Revised", "today": "YYYY-MM-DD" }` |
| PATCH | `/api/v1/revisions/:id/date` | Yes | Reschedule a pending topic: `{ "revisionDate": "YYYY-MM-DD" }` |
| GET, POST | `/api/v1/habits` | Yes | List your habits, or add one |
| GET, PUT, DELETE | `/api/v1/habits/:id` | Yes | View, replace or delete one |
| PATCH | `/api/v1/habits/:id/status` | Yes | `{ "status": "Archived" }` or `"Active"` |
| PUT, DELETE | `/api/v1/habits/:id/records/:date` | Yes | Save or remove the entry for one habit on one date |
| PUT | `/api/v1/habits/goal` | Yes | Daily study goal: `{ "minutes": 240 }`. Empty removes it |
| GET | `/api/v1/habits/day/:date` | Yes | Every habit on that date, with its entry and the day's totals |
| GET | `/api/v1/habits/week/:date` | Yes | The week (Monday to Sunday) containing that date |
| GET | `/api/v1/habits/month/:month` | Yes | Totals for each day of a month, such as `2026-12` |
| GET | `/api/v1/habits/stats` | Yes | Streaks, active days and this week's consistency |
| GET | `/api/v1/coding` | Yes | Your saved GitHub and LeetCode progress |
| PUT, DELETE | `/api/v1/coding/github` | Yes | Save the profile and fetch its data, or remove it |
| POST | `/api/v1/coding/github/refresh` | Yes | Fetch the GitHub data again |
| PUT, DELETE | `/api/v1/coding/leetcode` | Yes | Save the profile and solved counts, or remove them |
| GET | `/api/v1/interview-prep?today=YYYY-MM-DD` | Yes | Upcoming interviews with checklist counts, and your HR answers |
| POST | `/api/v1/interview-prep/answers` | Yes | Add one |
| PUT, DELETE | `/api/v1/interview-prep/answers/:id` | Yes | Replace or delete one |
| GET | `/api/v1/dashboard?today=YYYY-MM-DD` | Yes | Placement, learning, revision, habit and coding totals and lists |

Send the token as `Authorization: Bearer <token>`. Errors look like
`{ "error": { "message": "...", "fields": { "email": "..." } } }`.

**Fields.** `PUT` replaces the whole item, so send every field. Dates are `YYYY-MM-DD`. Links must start with
`http://` or `https://`.

- Profile: `name` (required), `college`, `degree`, `department`, `graduationYear`, `skills` (list), `preferredRoles`
  (list), `resumeUrl`, `bio`
- Opportunity: `company` and `title` (required), `description`, `jobType` (Full-time, Internship), `location`, `workMode`
  (On-site, Hybrid, Remote), `salary`, `eligibility`, `requiredSkills` (list), `deadline`, `applicationUrl`, `sourceUrl`
- Application: `company`, `role` and `appliedOn` (required), `status` (Applied, Assessment, Interview, Selected, Rejected,
  Withdrawn), `interviewDate`, `notes`, `opportunityId`
- Resource: `title` and `url` (required), `type` (YouTube video, Blog article, Documentation, Tutorial, Online course),
  `topic`, `description`, `difficulty` (Beginner, Intermediate, Advanced), `status` (Not Started, In Progress, Completed)
- Revision: `topic` and `revisionDate` (required), `subject`, `description`, `priority` (Low, Medium, High), `status`
  (Not Started, Learning, Revised), `completedOn`

- Habit: `name`, `category` (any text) and `dailyTarget` in minutes (all required), `description`
- Habit entry: `completed`, `minutes`, `note`. At least one must be filled in.
- GitHub: `profile` (required), a username or profile link
- HR answer: `question` (required, up to 200 characters), `answer` (up to 1,500)
- LeetCode: `profile`, `easy`, `medium` and `hard` (all required)

`today` is the user's own date (`YYYY-MM-DD`). Send it in the body when something is saved, and as `?today=` when reading
habits, so the right day is used. Without it, the server uses the current UTC date.

**List filters.** Every list takes `page` and `limit` (up to 100). All except revisions take `search`.

- Opportunities: `jobType`, `workMode`, `bookmarked=true`, `openOn=YYYY-MM-DD` (hides deadlines before that date) and
  `sort=deadline` (only shows opportunities that have a deadline)
- Applications: `status`
- Resources: `type`, `topic`, `status`, and `sort` (`newest`, `unfinished` or `completed`)
- Revisions: `view` (`all`, `upcoming`, `overdue` or `revised`), `subject`, `priority`, `status`, `sort=latest`, and `today`

**Rules.**

- Everything a user saves is private. Asking for another user's item returns 404.
- One application per opportunity: a second one returns 409. A unique database index enforces this. Applications without a
  related opportunity are not limited.
- A topic is overdue when its date has passed and it is not revised. A topic due today counts as upcoming.
- One entry per habit per date. Saving again updates it, and a unique database index enforces it.
- Entries keep the habit's name, category and target from that day. Editing a habit changes today's entry but not earlier
  ones, and deleting a habit keeps its entries.
- A day is active when at least one habit was completed. The current streak counts back from today, or from yesterday if
  nothing is completed yet today.
- A habit is missed when it was expected and not completed on a day that is over. Days before it was created, or while it
  was archived, are never missed.
- A study goal applies from the day it is set. Earlier days keep the goal they had.
- The completion date is set when a resource is completed or a topic is revised, and cleared if it is reopened.
- An interview checklist belongs to one application and has at most 15 items. Editing the application does not change it.
- A topic that is still waiting to be revised cannot be added again for the same subject (409). Adding several topics at once
  skips every topic already in the planner, and saves none if anything is invalid.
- Each HR question is saved once per user, and at most 20 are kept.
- Deleting an opportunity keeps its application, which has its own copy of the company and role.

## Coding Progress

Open **Coding Progress** in the sidebar and enter your GitHub username or profile link. There is nothing to configure: no
token, OAuth app or `.env` setting. For LeetCode, enter your profile and copy the solved counts from your profile page.

- The backend reads GitHub's official public API without a login, so private repositories never appear.
- GitHub allows 60 such requests an hour for each IP address. One sync uses three. Data is fetched only when you save the
  profile or press **Refresh**.
- If a refresh fails, the earlier data and its sync date stay. If GitHub is unavailable while you save a profile, the profile
  is saved and you can refresh later.
- GitHub shares public activity from the last 30 days, sometimes with a delay of a few hours, and without commit messages.
  The yearly contribution graph needs a token, so it is not included.
- The latest 10 activities and the 100 most recently updated repositories are kept. The repository count is always complete.
- LeetCode has no official public API. The app never contacts LeetCode and never asks for a password or cookie.

`GITHUB_API_URL` exists only so the automated tests can use a stand-in for GitHub. Leave it unset.

## Restricting registration in production

Sign up is open in development. When `NODE_ENV=production` it is **closed** unless `ALLOW_REGISTRATION=true`.
To create your own account on a live server, set it to `true`, register, then remove it and restart.

## How the code is organised

```
client/src/
  components/   Reusable UI: buttons, cards, sidebar, route guards
  context/      AuthContext: who is logged in
  hooks/        useAuth, useForm, useFetch, useListParams, useNotice, usePageTitle
  layouts/      Page frames: the app (sidebar) and the login screens
  pages/        One file per page
  services/     API calls
  utils/        Date helpers, menu choices and the list of modules
server/src/
  config/       Environment variables and database connection
  routes/       URL to controller mapping
  controllers/  Read the request, send the response
  services/     The actual logic: one file per module
  middleware/   Login check, rate limit, error handling
  models/       Mongoose models
  utils/        Validation, profile links, list filters, calendar and streak maths, ApiError
```

A request goes: route, then middleware, then controller, then service, then model.

## Adding a job source later

`createOpportunity(userId, data)` in `server/src/services/opportunityService.js` validates and saves an opportunity. A future
integration only has to turn a job from an official API into the same fields and call it.

## Good to know

- The login token lasts 7 days and is kept in the browser's `localStorage`. This is simple, but a script injected
  into the page could read it, so avoid rendering untrusted HTML.
- After 20 failed login or sign up attempts from one IP address in 15 minutes, further attempts are blocked.
