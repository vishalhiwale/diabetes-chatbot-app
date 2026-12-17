FROM python:3.11-slim

WORKDIR /app

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1
ENV HF_HUB_DISABLE_TELEMETRY=1
ENV OMP_NUM_THREADS=2
ENV MKL_NUM_THREADS=2

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Install CPU-only PyTorch
RUN pip install --no-cache-dir \
    --index-url https://download.pytorch.org/whl/cpu \
    --extra-index-url https://pypi.org/simple \
    torch==2.10.0+cpu

# Install remaining dependencies
COPY requirements-docker.txt .

RUN pip install --no-cache-dir -r requirements-docker.txt

# Copy application
COPY backend/ ./backend/
COPY ragPipeline/ ./ragPipeline/

EXPOSE 8000

CMD ["uvicorn", "backend.chat_api:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]