# Prasadam Pre-order

A small web app for a temple board. Devotees choose a temple, pick prasadam items, and pre-order them for collection at a temple counter. Staff can see the orders and cancel them.

Each feature arrived in its own pull request, listed below.

## Stack

- React and TypeScript (strict)
- Vite
- Tailwind CSS
- React Router
- Redux Toolkit with RTK Query
- redux-persist, which keeps the cart in the browser
- React Hook Form and Zod
- Radix UI alert dialog
- use-debounce
- Vitest and React Testing Library
- ESLint

## Run

Needs Node.js 22.22.2 or newer in the 22 line, or 24.15 or newer in the 24 line.

```
npm install
npm run dev
```

## Mock API

There is no backend. `src/api/mockApi.ts` keeps temples, items, counters and orders in memory, so a page refresh resets them. Every call takes 200 to 1000 ms and 10% of calls fail.

To change how often calls fail, create a file named `.env.local` in the project folder with a number from 0 to 1, then restart `npm run dev`:

```
VITE_API_FAILURE_RATE=1
```

With 1 every call fails, with 0 none do. Git ignores this file. Delete it to go back to 10%.

## Check

```
npm run lint
npm test
npm run build
```

`npm test` runs every test once. `npm run preview` serves the built app.

## Folders

- `src/api`: types, sample data, the mock API and the RTK Query hooks
- `src/store`: the store and the cart
- `src/pages`: one file for each page, with its tests beside it
- `src/components`: pieces used by the pages
- `src/utils`: formatting, form and filter rules, focus helper

## Pull requests

The five problems ship as five pull requests, one for each:

1. [Items list](https://github.com/harshaprabhakaran/tdb-prasadam-frontend/pull/6)
2. [Cart and order form](https://github.com/harshaprabhakaran/tdb-prasadam-frontend/pull/7)
3. [Order confirmation](https://github.com/harshaprabhakaran/tdb-prasadam-frontend/pull/8)
4. [Orders list](https://github.com/harshaprabhakaran/tdb-prasadam-frontend/pull/9)
5. [Mobile and accessibility](https://github.com/harshaprabhakaran/tdb-prasadam-frontend/pull/10)
