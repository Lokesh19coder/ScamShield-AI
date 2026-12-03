# ScamShield API

This is the initial backend foundation for ScamShield. It provides a basic status endpoint and a health check. Scam detection, risk scoring, databases, and authentication are not implemented yet.

## 1. Open the backend folder

In PowerShell, move into the backend directory:

```powershell
cd "C:\Users\lokes\OneDrive\Documents\ScamShield AI\backend"
```

## 2. Create and activate the virtual environment

The project virtual environment is stored in `backend\venv`. If it has not been created yet, run:

```powershell
python -m venv venv
```

Activate it in Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

When activated, PowerShell normally shows `(venv)` at the start of the prompt.

## 3. Install dependencies

Install the packages listed in `requirements.txt`:

```powershell
python -m pip install -r requirements.txt
```

## 4. Start the development server

Run this command from the backend directory while the virtual environment is active:

```powershell
python -m uvicorn main:app --reload
```

Uvicorn will serve the API at `http://127.0.0.1:8000/`. Keep this terminal open while using the server. Press `Ctrl+C` to stop it.

## 5. Open the API and its documentation

- API status: <http://127.0.0.1:8000/>
- Health check: <http://127.0.0.1:8000/health>
- Interactive Swagger documentation: <http://127.0.0.1:8000/docs>

The root and health endpoints return simple JSON responses. The `/docs` page is generated automatically by FastAPI.

## Preliminary rule-based analysis

The `POST /api/analyze` endpoint checks messages, URLs, and job offers against a small set of transparent warning-sign rules. It is a preliminary assessment, not an AI/ML model, a guarantee, or proof that content is safe.

Example request body:

```json
{
  "content_type": "message",
  "content": "Congratulations! You won a prize. Pay a processing fee immediately."
}
```

`content_type` must be `message`, `url`, or `job`. Empty and whitespace-only content and unsupported types are rejected with HTTP 422 validation errors. A successful response includes `risk_score` (0–100), `risk_level`, matched indicators with their point contributions, an explanation, and recommendations.

The current scoring adds each matched rule's weight once, then caps the sum at 100. Low Risk is 0–29, Medium Risk is 30–59, and High Risk is 60–100. These are simple thresholds for the first version and do not guarantee accuracy.

## Render deployment configuration

The repository-root `render.yaml` describes a Python web service whose root directory is `backend`. Render installs `requirements.txt`, checks `/health`, and starts Uvicorn bound to `0.0.0.0` using Render's provided `$PORT` value.

Set the `CORS_ORIGINS` environment variable for the Render service to the exact frontend origin, such as `https://your-project.vercel.app`. Multiple allowed origins can be comma-separated. Do not include a path. If this variable is not set, the API allows the local Vite development origins instead.

For the Vercel frontend, set `VITE_API_BASE_URL` to the public Render service origin, such as `https://your-api.onrender.com`. This is a public URL, not a secret. Vite embeds `VITE_` values into browser assets, so do not store API keys or credentials in frontend environment variables.
