# TeamPlay Hub

A deployable B2B SaaS prototype for remote team mini-games. The app includes:

- A premium admin dashboard at `/dashboard`
- A modular game registry with isolated game folders in `src/games`
- A fully playable `The Hive Mind` module
- A reserved `The Team Grid` placeholder module
- A lightweight Express API server for shared session state across devices

## Stack

- React + Vite
- Tailwind CSS
- Framer Motion
- Recharts
- Express

## Local development

1. Install dependencies:

```bash
npm install
```

2. Start the API server:

```bash
npm run dev:server
```

3. In a second terminal, start the client:

```bash
npm run dev:client
```

The Vite client proxies `/api` calls to the local Express server on port `3000`.

## Production build

```bash
npm run build
npm run start
```

The server serves the compiled Vite app from `dist/` and exposes the session API under `/api`.

## Railway deployment

This repo is already configured for Railway with [railway.json](/C:/Users/amitr/Desktop/Codex%20Projects/Team%20Game%20portal/railway.json).

Use these settings if Railway asks:

- Build command: `npm run build`
- Start command: `npm run start`

Railway will provide the `PORT` environment variable automatically.

## API shape

- `POST /api/sessions`
- `GET /api/sessions/:sessionId`
- `POST /api/sessions/:sessionId/players`
- `POST /api/sessions/:sessionId/start`
- `POST /api/sessions/:sessionId/reveal`
- `POST /api/sessions/:sessionId/advance`
- `POST /api/sessions/:sessionId/votes`

## Important prototype note

This deployment package uses in-memory server state for simplicity. It works well for demos and single-instance hosting, but sessions reset whenever the Railway service restarts or redeploys. The next production-grade step would be swapping the in-memory store for Supabase or Postgres.
