# Gym Tracker

A local-first, responsive workout log for recording strength-training sets and reviewing weekly training activity. No sign-in or backend is required.

## Features

- Record exercise, date, sets, reps, weight (kg), and optional notes.
- Search and filter training history; edit or delete entries.
- Review total sessions, sets, training volume, and a seven-day chart.
- Keep data in browser storage; export or import a validated JSON backup.
- Accessible form labels, keyboard interaction, and responsive layout.

## Development

Node.js 24 recommended.

```sh
npm ci
npm run dev
npm test
npm run test:ui
npm run check
npm run build
```

Open the Vite URL printed in the terminal. Use `npm run preview` to preview the production build.

## Data and privacy

Records are stored in this browser profile, not synchronized. Export a backup before clearing browser data or moving to another device. Only import trusted files. This tool records activity; it is not medical or training advice.

## Stack

React, TypeScript, Vite, CSS and Node's built-in test runner. See `src/domain` for the independently tested data logic.
