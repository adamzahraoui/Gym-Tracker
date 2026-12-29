# Gym Tracker

A local-first, responsive workout log for recording strength-training sets and reviewing weekly training activity. No sign-in or backend is required.

**[Open the live Gym Tracker demo](https://adamzahraoui.me/Gym-Tracker/)**

## Features

- Record exercise, date, sets, reps, weight (kg), and optional notes.
- Search all entries or use rolling 7-, 30-, and 90-day filters; sort by date, weight, or volume.
- Edit or delete a record, or repeat its working values in a new draft dated today.
- Review exercise-level totals, distinct training days, and the highest logged working weight.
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

## Interpreting progress

Training volume is sets × reps × added weight (in kilograms). Bodyweight-only exercises contribute sets and training days but do not invent a weight. The highest logged working weight is an observed value, not an estimated one-rep maximum. Exercise insights combine case-insensitive names with normalized whitespace. History filters affect displayed records only, not the underlying log or all-date insights. Repeat copies working values into a new draft without copying notes or modifying the original.

## Data and privacy

Records are stored in this browser profile, not synchronized. Export a backup before clearing browser data or moving to another device. Only import trusted files. This tool records activity; it is not medical or training advice.

## Stack

React, TypeScript, Vite, CSS and Node's built-in test runner. See `src/domain` for the independently tested data logic.
