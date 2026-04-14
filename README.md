# AI Bug Explainer

AI Bug Explainer takes an error message and code snippet, then returns:

- plain-English explanation
- root cause
- corrected code
- line-level wrong vs updated highlights
- suggested fixes
- confidence score

## Tech Stack

- `frontend`: React + Vite
- `backend`: FastAPI + Groq API
- `vscode-extension`: VS Code extension (optional)

## Local Development

### 1) Backend

```bash
cd backend
python -m venv venv
```

Windows PowerShell:

```bash
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create env file from sample:

```bash
copy .env.example .env
```

Set `GROQ_API_KEY` in `backend/.env`, then run:

```bash
uvicorn main:app --reload --port 8000
```

Health checks:
- `http://localhost:8000/`
- `http://localhost:8000/api/health`

### 2) Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173`.

## API Request Example

Endpoint: `POST /api/explain`

```json
{
  "error_text": "TypeError: Cannot read properties of undefined",
  "language": "javascript",
  "code": "const user = null; console.log(user.name);"
}
```

## Deployment (Free + Reliable)

Recommended setup:
- Backend: **Render** (Free Web Service)
- Frontend: **Vercel** (Free Hobby)

Detailed deployment steps: see `DEPLOYMENT.md`.

## VS Code Extension

Extension source is in `vscode-extension`.
