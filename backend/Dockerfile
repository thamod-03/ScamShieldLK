# Production image for the FastAPI service (Railway or any container host).
# Build context is this backend/ directory.
FROM python:3.11-slim

# Screenshot OCR stays off in production until RW-10 validation; build with
# --build-arg WITH_OCR=true to include Tesseract and English, Sinhala and Tamil data.
ARG WITH_OCR=false
RUN if [ "$WITH_OCR" = "true" ]; then \
      apt-get update \
      && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-eng tesseract-ocr-sin tesseract-ocr-tam \
      && rm -rf /var/lib/apt/lists/*; \
    fi

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH"

RUN pip install --no-cache-dir "uv>=0.5,<1"

WORKDIR /app
COPY pyproject.toml uv.lock .python-version ./
RUN uv sync --locked --no-dev --no-install-project
COPY app ./app

RUN useradd --system --uid 10001 --no-create-home scamshield
USER scamshield

ENV SCAMSHIELD_ENV=production
EXPOSE 8000
# Railway sets PORT. Proxy headers are read only from addresses listed in FORWARDED_ALLOW_IPS
# (uvicorn's default is 127.0.0.1); see docs/OPERATIONS_RUNBOOK.md before changing it.
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --no-server-header"]
