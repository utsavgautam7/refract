# Deploying Refract

The app is two services: an Express API (deploy to Render) and a Next.js
frontend (deploy to Vercel). They connect through two environment variables.

## 1. Push the repository to GitHub

```bash
git init
git add .
git commit -m "Refract production build"
git branch -M main
git remote add origin https://github.com/<you>/refract.git
git push -u origin main
```

The included `.gitignore` keeps `.env` files and `node_modules` out of the repo.
Never commit real keys. Set them in the Render and Vercel dashboards instead.

## 2. Deploy the backend to Render

`render.yaml` in the repo root defines the service. In the Render dashboard:

1. New, then Blueprint, and point it at your repository. Render reads
   `render.yaml`.
2. Set the environment variables marked `sync: false`:
   - `DATABASE_URL` (Neon connection string)
   - `GROQ_API_KEYS` (comma separated pool)
   - `GOOGLE_CLIENT_ID` (optional)
   - `CLIENT_ORIGIN` (your Vercel URL, for example `https://refract.vercel.app`)
3. `JWT_SECRET` is generated automatically. Deploy.

Your API will be live at `https://refract-api.onrender.com`. Verify with
`/api/health`.

## 3. Deploy the frontend to Vercel

1. Import the repository in Vercel and set the project root to `frontend`.
2. Add an environment variable `NEXT_PUBLIC_API_URL` set to your Render API URL,
   for example `https://refract-api.onrender.com`.
3. Deploy.

## 4. Connect the two

- Backend `CLIENT_ORIGIN` must equal the Vercel URL (enables CORS).
- Frontend `NEXT_PUBLIC_API_URL` must equal the Render URL.
- For Google login, add the Vercel URL as an authorized JavaScript origin in the
  Google Cloud console for your OAuth client ID.

Redeploy both after changing environment variables so they pick up new values.
