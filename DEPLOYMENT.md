# Deployment Guide (Render + Vercel)

This guide deploys the project on free and reliable platforms:

- Backend: Render
- Frontend: Vercel

## 1) Deploy Backend on Render

1. Push your project to GitHub.
2. Go to [Render](https://render.com/) and sign in.
3. Click `New +` -> `Web Service`.
4. Connect your GitHub repo.
5. Configure:
   - **Name**: `ai-bug-explainer-backend` (or any name)
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `GROQ_API_KEY` = your Groq key
   - `FRONTEND_ORIGINS` = `https://<your-vercel-domain>`
7. Deploy and wait until status is live.
8. Verify:
   - `https://<your-render-domain>/api/health` should return `{"status":"ok"}`.

## 2) Deploy Frontend on Vercel

1. Go to [Vercel](https://vercel.com/) and sign in.
2. Click `Add New...` -> `Project`.
3. Import the same GitHub repo.
4. Configure:
   - **Framework**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add environment variable:
   - `VITE_API_BASE_URL` = `https://<your-render-domain>`
6. Deploy.

## 3) Final CORS Update (important)

After frontend deploy, copy the actual Vercel domain and set backend env:

- `FRONTEND_ORIGINS=https://<your-vercel-domain>`

If using preview deployments too, you can provide multiple origins separated by commas:

- `FRONTEND_ORIGINS=https://<prod-domain>,https://<preview-domain>`

Redeploy backend after changing env vars.

## 4) End-to-End Verification

1. Open frontend URL.
2. Submit sample error + code.
3. Confirm response sections appear:
   - explanation
   - root cause
   - suggested fixes
   - confidence score
   - fixed code
   - line highlights
4. If request fails, inspect:
   - Render logs (backend errors)
   - Browser network tab (frontend request URL)

## 5) Optional: Deploy VS Code Extension

The extension can point to deployed backend by setting:

- `aiBugExplainer.apiBaseUrl = https://<your-render-domain>`

You can then package and distribute `.vsix` locally or publish later.
