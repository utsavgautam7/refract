# RefractGen

The repository security product lives in [refractgen/](refractgen/). Its Cloudflare Worker, browser application, local scanner, database migrations and deployment instructions are in that directory.

[Live application](https://refractgen.tech) · [Developer documentation](https://refractgen.tech/docs)

## Existing SecurAI application

One idea, every channel. SecurAI, a product of Secur AI Pvt. Ltd., is an AI content repurposing SaaS. Paste a
blog post, transcript, or rough idea, pick a target channel and tone, and get
publish ready copy for Twitter and X threads, LinkedIn posts, newsletters, blog
intros, YouTube descriptions, and Instagram captions, powered by
[Groq](https://groq.com).

Built as a full SaaS: email and password auth plus Google sign in, credit based
usage metering, plan tiers, generation history with favorites, multiple output
variations, and a simulated upgrade flow ready to wire to a payment provider.

## Tech stack

| Layer     | Tech                                                        |
| --------- | ----------------------------------------------------------- |
| Frontend  | Next.js 14 App Router, React 18, Tailwind CSS, TypeScript   |
| Backend   | Express 4, TypeScript (ESM), Zod validation                 |
| Database  | Neon serverless Postgres (`@neondatabase/serverless`)       |
| Auth      | JWT (`jsonwebtoken`), `bcryptjs`, Google Identity Services  |
| AI        | Groq SDK with a multi key rotation pool                     |

## Project structure

```
utsav/
├── backend/                 # Express API
│   ├── src/
│   │   ├── config.ts        # env config (multi Groq keys, Google, Neon)
│   │   ├── db.ts            # Neon Postgres client + schema init
│   │   ├── types.ts         # shared types, plans, channels, tones
│   │   ├── server.ts        # app entry
│   │   ├── middleware/auth.ts
│   │   ├── services/
│   │   │   ├── auth.ts      # hashing + JWT helpers
│   │   │   ├── google.ts    # Google ID token verification
│   │   │   ├── prompts.ts   # system + per channel prompt engineering
│   │   │   └── groq.ts      # Groq abstraction, key rotation, variations
│   │   └── routes/
│   │       ├── auth.ts      # /register /login /me /google
│   │       ├── generate.ts  # /generate /history /favorite /delete
│   │       └── plans.ts     # /plans /upgrade
│   └── .env.example
└── frontend/                # Next.js app
    ├── public/              # logo + og image assets
    ├── src/
    │   ├── app/             # /, /login, /register, /pricing, /dashboard
    │   ├── components/      # Logo, Navbar, Footer, GoogleSignInButton
    │   └── lib/             # api client, auth context, types
    └── .env.example
```

## Prerequisites

- Node.js 18 or newer
- A [Neon](https://console.neon.tech) Postgres database (free tier works)
- A [Groq API key](https://console.groq.com/keys) (optional, a demo mode runs without one)
- A Google OAuth client ID (optional, only needed for Google sign in)

## Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=4000
CLIENT_ORIGIN=http://localhost:3000
JWT_SECRET=replace-with-a-long-random-string

GROQ_API_KEYS=key1,key2,key3      # one or many, comma separated
GROQ_MODEL=openai/gpt-oss-120b
DATABASE_URL=                      # from https://console.neon.tech
GOOGLE_CLIENT_ID=                  # optional, from Google Cloud Console
FAL_KEY=                           # optional, enables the AI video generator
FAL_VIDEO_MODEL=fal-ai/wan-25-preview/text-to-video
VIDEO_CREDIT_COST=10               # credits per 5 second clip, 10 second clips cost double
```

Notes:

- DATABASE_URL is the Neon connection string. On startup the server creates the
  `users` and `generations` tables automatically.
- GROQ_API_KEYS accepts a single key or a comma separated pool. The server
  rotates keys round robin and fails over on rate limit or auth errors. Without
  a key the API runs in demo mode and returns placeholder content.
- GOOGLE_CLIENT_ID enables the Google sign in button. Add your site origin as an
  authorized JavaScript origin in the Google Cloud console. Leave blank to
  disable Google login. The OAuth client secret is not required for this flow.
- FAL_KEY enables AI video rendering through the fal.ai queue API. Without it the
  video tab still works for writing prompts, and rendering shows as coming soon.

Run it:

```bash
npm run dev      # http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                  # http://localhost:3000
```

Open http://localhost:3000, create an account, and start generating.

## API reference

| Method | Endpoint                        | Auth | Description                            |
| ------ | ------------------------------- | ---- | -------------------------------------- |
| GET    | `/api/health`                   | no   | Service and config status              |
| GET    | `/api/meta`                     | no   | Channels, tones, Google client id      |
| POST   | `/api/auth/register`            | no   | Create account                         |
| POST   | `/api/auth/login`               | no   | Log in, returns JWT                    |
| POST   | `/api/auth/google`              | no   | Sign in with a Google ID token         |
| GET    | `/api/auth/me`                  | yes  | Current user                           |
| POST   | `/api/generate`                 | yes  | Generate 1 to 3 variations             |
| GET    | `/api/generate/history`         | yes  | Recent generations, filter favorites   |
| PATCH  | `/api/generate/:id/favorite`    | yes  | Toggle favorite                        |
| DELETE | `/api/generate/:id`             | yes  | Delete a generation                    |
| GET    | `/api/plans`                    | no   | Plan tiers                             |
| POST   | `/api/plans/upgrade`            | yes  | Switch plan (paid plans blocked, coming soon) |
| POST   | `/api/contact`                  | no   | Contact form, rate limited per IP      |
| POST   | `/api/video/prompt`             | yes  | AI writes a video prompt from an idea  |
| POST   | `/api/video`                    | yes  | Start a video render (reserves credits) |
| GET    | `/api/video`                    | yes  | List your videos                       |
| GET    | `/api/video/:id`                | yes  | Poll a render, refunds on failure      |
| DELETE | `/api/video/:id`                | yes  | Delete a finished video                |

Authenticated requests use `Authorization: Bearer <token>`.

## SaaS mechanics

- Credits: every generation costs one credit per variation. New free accounts
  start with twenty. Deduction is atomic with a conditional update that prevents
  races and blocks generation when credits reach zero.
- Plans: Free (20 credits, refilled every 30 days) is available. Pro ($19) and
  Business ($49) are marked coming soon and the API refuses to select them.
  Defined in `backend/src/types.ts` with an `available` flag.
- Videos: credits are reserved before rendering and refunded automatically if
  the render fails or times out.

## Build and verify

```bash
cd backend && npm run typecheck && npm run build
cd frontend && npm run build
```

Both type check and build cleanly.

## Next steps to production

- Swap the simulated upgrade for Stripe Checkout plus webhooks.
- Move JWT from localStorage to httpOnly cookies with refresh tokens.
- Add rate limiting and structured request logging on the API.
