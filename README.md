# Spark - AI Project Idea Generator

Spark is a full-stack app for brainstorming unusual AI-native project ideas. It pairs a React + Vite frontend with an Express backend that calls Anthropic Claude to generate and blend concepts, while saving favorites locally in JSON.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   npm --prefix client install
   ```

2. Create your environment file:
   ```bash
   copy .env.example .env
   ```
   Then add your Anthropic API key to `ANTHROPIC_API_KEY`.
   If you skip this step, Spark now runs in a built-in demo mode so generate/blend still work locally.

3. Run the app:
   ```bash
   npm run dev
   ```

Frontend: `http://localhost:5173`
Backend: `http://localhost:3001`

## Features

- Domain selector for Art, Tech, Social Good, Education, Business, and Wild Card
- Three-step uniqueness slider
- Generate 3 AI-native ideas with Claude
- Blend any 2 generated ideas into a hybrid concept
- Save favorites to `server/data/saved.json`
- Regenerate ideas with one click
- Copy any idea to the clipboard
- History panel for the last 5 sessions via `localStorage`
- Export saved ideas as `.txt` or `.md`
- Dark mode toggle
- Loading skeletons and toast notifications

## Scripts

- `npm run dev` - run the Express API and Vite client together
- `npm run server` - run only the backend with nodemon
- `npm run client` - run only the frontend
- `npm run build` - build the frontend into `dist/`
- `npm run start` - run the production server

## Deployment Notes

- Frontend-only deploys can point API calls to a hosted backend by changing the frontend proxy/API setup later.
- Full-stack deploys can build the client with `npm run build` and then serve `dist/` from the Express server.
