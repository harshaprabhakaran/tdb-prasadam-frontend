# Prasadam Pre-order

A small web app for a temple board. Devotees choose a temple, pick prasadam items, and pre-order them for collection at a temple counter. Staff can see the orders and cancel them.

The `main` branch starts as the base project. Each feature arrives in its own pull request, listed below.

## Stack

- React and TypeScript (strict)
- Vite
- Tailwind CSS
- Vitest and React Testing Library
- ESLint

## Run

Needs Node.js 22.22.2 or newer in the 22 line, or 24.15 or newer in the 24 line.

```
npm install
npm run dev
```

## Check

```
npm run lint
npm test
npm run build
```

`npm run preview` serves the built app.

## Pull requests

The five problems ship as five pull requests, one for each:

1. Items list
2. Cart and order form
3. Order confirmation
4. Orders list
5. Mobile and accessibility
