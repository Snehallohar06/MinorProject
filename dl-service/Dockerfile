FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    ML_SERVICE_HOST=0.0.0.0 \
    ML_SERVICE_PORT=8001 \
    INSIGHTFACE_MODEL=buffalo_l

WORKDIR /app

# System libraries required by InsightFace (Cython build), OpenCV, and ONNX Runtime
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    python3-dev \
    libgl1 \
    libglib2.0-0 \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

COPY app ./app

# Persistent cache directory for InsightFace buffalo_l models
RUN mkdir -p /root/.insightface

EXPOSE 8001

HEALTHCHECK --interval=15s --timeout=10s --start-period=180s --retries=5 \
  CMD python -c "import urllib.request; r = urllib.request.urlopen('http://localhost:8001/health'); exit(0 if r.status == 200 else 1)"

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001"]
