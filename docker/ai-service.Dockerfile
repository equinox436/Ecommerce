FROM python:3.11-slim

ARG SERVICE=recommendation
ENV SERVICE=${SERVICE}
ENV PYTHONPATH=/app
ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY shared/ ./shared/
COPY ${SERVICE}/ ./${SERVICE}/

ENV SERVICE_PORT=8001
EXPOSE 8001 8002 8003 8004 8005

CMD uvicorn ${SERVICE}.app.main:app --host 0.0.0.0 --port ${SERVICE_PORT}
