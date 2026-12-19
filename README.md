# PBBF Connect

A public-facing Pakistan Basketball website: championships, fixtures, results, teams, players, news, an interactive venue map and a contact directory.

> **Demo status:** All data (events, teams, players, scores, news, contacts) is sample data and is labelled as such on the site. No live scores are shown as real. Supabase is not connected yet.

## Tech stack

- React 18 + Vite
- JavaScript
- Tailwind CSS v4
- Lucide React (icons)
- Recharts (scorecard charts)
- React Leaflet + OpenStreetMap (map)

## Features

- Hero with featured championship and countdown to the next event
- Events and championships with search, filters and detail pages
- Fixtures and results with match scorecards and quarter-by-quarter chart
- Live scores page (clearly labelled; shows no live matches until real data is connected)
- Teams and players with search and filters
- News and updates with category filter
- Interactive basketball map of venues and associations
- Contact directory with search
- Demo team registration flow (nothing is saved or sent)
- Admin panel placeholder
- Responsive layout for desktop, tablet and mobile

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (usually http://localhost:5173).

## Scripts

| Command           | Description                    |
| ----------------- | ------------------------------ |
| `npm run dev`     | Start the development server   |
| `npm run build`   | Create a production build      |
| `npm run preview` | Preview the production build   |

## Project structure

```
src/
  main.jsx     App entry point
  index.css    Tailwind import and theme colours
  data.js      Demo data (replace with Supabase later)
  App.jsx      Routing, pages and components
```

Navigation uses hash links (`#/events`, `#/fixtures/m4`), so no router library is needed.

## Roadmap

- Connect Supabase (data, authentication, registrations)
- Real admin panel for events, matches and news
- Real photography and gallery
- Calendar view, standings table and player profile pages
- Split `App.jsx` into pages and components

## Admin Credentials
- email: pressmoss@gmail.com
- password: pressmoss

## Notes

Map tiles are from OpenStreetMap contributors. Branding and content are original and not copied from any reference site.
