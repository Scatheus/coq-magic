# Coq Magic

Restaurant ordering and delivery platform for Coq Magic – authentic Moroccan rotisserie.

## Quick Start

```bash
npm install
npm start
```

## Environment

Create `.env.local` with:

```
REACT_APP_SUPABASE_URL=your_url
REACT_APP_SUPABASE_ANON_KEY=your_key
```

## Stack

- React 18
- Supabase (Auth, Database, Edge Functions)
- Vercel (Hosting)

## Structure

```
src/
├── components/     # Reusable UI components
├── data/           # Static data and constants
├── App.js          # Main layout and routes
├── AuthContext.js  # Authentication provider
├── OrderContext.js # Cart and order state
└── supabaseClient.js # Database client
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Development server |
| `npm run build` | Production build |
| `npm test` | Run tests |

## Deployment

Push to `main` branch to trigger automatic Vercel deployment.

---

© 2026 Coq Magic. All rights reserved.
