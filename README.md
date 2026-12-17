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

State is persisted in `localStorage` — no backend. Payment flows directly
between company and founder; FirstDeal does not hold client funds.

## Stack

Vite · vanilla TypeScript · hand-written CSS · hash-based routing

## Run

```sh
npm install
npm run dev     # http://localhost:5173
npm run build   # tsc + vite build
```

## Structure

```
src/
  main.ts            app shell + router dispatch
  router.ts          hash routing
  store.ts           localStorage-backed state (challenges, applications, pilots)
  data.ts            seed challenges/pilots
  types.ts           domain types
  views/             home, challenges, challengeDetail, postChallenge, pilots
```
