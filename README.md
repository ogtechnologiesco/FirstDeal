# FirstDeal — prototype

First customers. First revenue. First business.

A front-end prototype of the FirstDeal concept: a curated B2B marketplace
connecting young founders (18–30) with SMEs in Vienna that publish small,
funded challenge briefs — paid pilots that become first references and
repeat work.

## What it demonstrates

- **Challenge board** — funded briefs from Vienna SMEs across four categories
  (Automation, Data + Reporting, Websites + Digital, Operations)
- **Brief detail + apply** — founders submit short proposals against a defined
  problem, budget and success criteria
- **Post a challenge** — SME-side brief creation with scope and acceptance criteria
- **Pilots** — milestone tracking for running paid pilots + submitted applications
- **Profile & settings** — Google sign-in, display name / role / bio, your
  posted challenges and applications
- **Admin review** (`#/admin`) — new challenges go live as *Under review*
  until an admin sets them *Open*; admins are listed in `ADMIN_EMAILS`

State lives in MongoDB Atlas (`firstdeal` database) via a small Express API.
Payment flows directly between company and founder; FirstDeal does not hold
client funds.

## Stack

Vite · vanilla TypeScript · hand-written CSS · hash-based routing ·
Express · MongoDB Atlas

## Run

Credentials live in `../atlas-credentials.env` (gitignored). For Google
sign-in, create an OAuth 2.0 **Web** client ID in Google Cloud Console
(consent screen: External), add your dev URL (e.g.
`http://localhost:5173`) under *Authorized JavaScript origins*, and set
`GOOGLE_CLIENT_ID=` in the env file. Set `ADMIN_EMAILS=` (comma-separated
Google account emails) to grant admin access. Then:

```sh
npm install
npm run server  # API on :3001, loads Atlas creds, seeds on first run
npm run dev     # http://localhost:5173 (proxies /api → :3001)
npm run build   # tsc + vite build
```

## Structure

```
server/
  index.ts           Express API + Atlas connection + first-run seeding
src/
  main.ts            app shell + router dispatch
  router.ts          hash routing
  store.ts           API client with in-memory cache (challenges, applications, pilots)
  data.ts            seed challenges/pilots (inserted into Atlas on first run)
  types.ts           domain types
  views/             home, challenges, challengeDetail, postChallenge, pilots
```
