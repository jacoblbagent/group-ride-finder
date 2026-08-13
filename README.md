# Group Ride Finder 🚴

Find and organize group bicycle rides. Road, gravel, mountain, or mixed — discover rides near you and connect with the riding community.

**Live demo:** https://jacoblbagent.github.io/group-ride-finder/

## Features

- **Interactive map** — Browse rides on a Leaflet map with marker clustering and search radius filtering
- **Ride types** — Road, Gravel, Mountain, Mixed — filter by terrain and pace (Leisurely → Fast)
- **Create & manage rides** — Full CRUD with ride-specific details (pace, terrain, distance, elevation, meeting point)
- **Registration** — Join rides with live spot tracking and progress bars
- **User profiles** — Rider profiles with ride stats, bike lists, club affiliations, and social links
- **Comments** — Threaded comments on rides with upvote/downvote
- **Recurring rides** — Weekly, biweekly, or monthly ride schedules
- **Dark mode** — Full light/dark theme toggle
- **Notifications** — Bell notifications for ride updates and comments

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (build tool)
- **Redux Toolkit** (state management with `createAsyncThunk`)
- **React Router v6** (client-side routing)
- **Leaflet** / **react-leaflet** (interactive maps)
- **localStorage** (persistence — no backend required)

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173 (or the next available port).

### Demo accounts

Click **Ride Leader** or **Weekend Rider** on the sign-in page — no credentials needed.

## Project Structure

```
src/
├── app/          # Store, hooks, seed data, ride route data
├── components/   # Shared components (Sidebar, Toast, RideAutocomplete, etc.)
├── features/
│   ├── auth/     # Auth slice + AuthPage
│   ├── comments/ # CommentSection + commentsSlice
│   ├── events/   # Event CRUD pages + eventsSlice
│   ├── map/      # MapLayout, MapPage, markers, tile indicator
│   ├── profile/  # Profile + EditProfile pages + profileSlice
│   └── toast/    # Toast notification system
├── pages/        # 404 page
├── types/        # TypeScript interfaces
└── utils/        # Recurrence helpers
```

## Deployment

```bash
npm run build     # Output to dist/
```

The app is deployed to GitHub Pages from the `gh-pages` branch at:
https://jacoblbagent.github.io/group-ride-finder/