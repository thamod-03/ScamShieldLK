# FastAPI service

## Local development

Requires Python 3.11 or 3.12. From this directory, create and activate a virtual environment, install the project, then run the ASGI server:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e .
python -m uvicorn app.main:app --reload
```

The process health endpoint is `GET /api/v1/health`. The text detector is `POST /api/v1/analyses`; send JSON such as `{"input_type":"message","text":"Please share your OTP","language_hint":"en"}`. The URL checker is `POST /api/v1/analyses/url`; send JSON such as `{"input_type":"url","url":"http://bit.ly/example","language_hint":"en"}`. Both return advisory risk, signal, next-step, limitation, rules-version, and retention fields. In development, interactive OpenAPI docs are at `/api/docs`.

Copy `backend/.env.example` to `backend/.env` and set `SCAMSHIELD_ENV` and `SCAMSHIELD_CORS_ORIGINS` as needed. `SCAMSHIELD_CORS_ORIGINS` is a JSON array, for example `["http://localhost:3000"]`. Never commit `.env` or secrets.

## Scope and safety

The health endpoint reports process liveness only; it does not claim Supabase, AI, or other dependencies are ready. Text and URL risk results use deterministic rules in memory and do not persist or log submissions or resolve/fetch URLs. An optional AI explanation can be requested only with per-request user consent; only derived risk/signal codes and language are sent. Results are not proof that a message or URL is fraudulent or safe. Sinhala and Tamil rules are unreviewed drafts.

The optional Groq explanation adapter is disabled by default. Its server-only configuration is `GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_REQUESTS_PER_MINUTE`, and `SCAMSHIELD_LLM_ENABLED`. `GET /api/v1/analysis-capabilities` reports whether the operator enabled it and configured a key. A user must separately opt in for each analysis request. Only risk and signal codes plus language are sent; raw user input is never sent. When available, the UI presents Groq's processing and retention disclosure before the optional consent control. The default per-IP throttle is process-local; use a shared limiter before multi-worker production deployment.
