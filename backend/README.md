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

Set `SCAMSHIELD_ENV` and `SCAMSHIELD_CORS_ORIGINS` in a local `.env` file when needed. `SCAMSHIELD_CORS_ORIGINS` is a JSON array, for example `["http://localhost:3000"]`. Never commit `.env` or secrets.

## Scope and safety

The health endpoint reports process liveness only; it does not claim Supabase, AI, or other dependencies are ready. Text and URL checkers use deterministic rules in memory and do not persist or log submissions, resolve or fetch URLs, or call an external AI provider. Results are not proof that a message or URL is fraudulent or safe. Sinhala and Tamil rules are unreviewed drafts.

The optional Groq explanation adapter is disabled by default. Its server-only configuration is `GROQ_API_KEY`, `GROQ_MODEL`, and `SCAMSHIELD_LLM_ENABLED`. Do not enable it for user traffic until explicit consent and the provider disclosure are implemented. The adapter is designed to send only risk and signal codes, never raw user input.
