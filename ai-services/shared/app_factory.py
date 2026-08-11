"""Shared FastAPI app factory.

CORS origins are read from the CORS_ALLOW_ORIGINS environment variable
(comma-separated list of URLs).  The wildcard "*" is never used in production:
  - If CORS_ALLOW_ORIGINS is unset, origins default to [] and a startup warning
    is emitted.
  - allow_credentials is set to True only when no wildcard is present (the
    combination of "*" + credentials is rejected by all browsers anyway and
    violates the CORS spec).
"""

import logging
import os
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)

_startup_logger = logging.getLogger("app_factory")


def _build_cors_config() -> tuple[list[str], bool]:
    """Parse CORS_ALLOW_ORIGINS and derive the allow_credentials flag."""
    raw = os.getenv("CORS_ALLOW_ORIGINS", "")
    if not raw.strip():
        _startup_logger.warning(
            "CORS_ALLOW_ORIGINS is not set — no origins will be allowed. "
            "Set it to a comma-separated list of frontend URLs."
        )
        return [], False

    origins = [o.strip() for o in raw.split(",") if o.strip()]
    has_wildcard = "*" in origins

    if has_wildcard:
        _startup_logger.warning(
            "CORS_ALLOW_ORIGINS contains '*'. "
            "allow_credentials has been forced to False to comply with the CORS spec. "
            "Use explicit origin URLs in production."
        )
        return origins, False   # wildcard + credentials is invalid

    return origins, True        # explicit origins — credentials are safe


def create_app(title: str, version: str = "1.0.0") -> FastAPI:
    app = FastAPI(title=title, version=version)
    logger = logging.getLogger(title)

    origins, allow_credentials = _build_cors_config()
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=allow_credentials,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # In-process request metrics (lightweight monitoring).
    app.state.metrics = {"requests": 0, "errors": 0}

    @app.middleware("http")
    async def monitor(request: Request, call_next):
        start = time.perf_counter()
        app.state.metrics["requests"] += 1
        # Propagate the backend correlation ID into every log line.
        request_id = request.headers.get("x-request-id", "-")
        try:
            response = await call_next(request)
        except Exception:
            app.state.metrics["errors"] += 1
            logger.exception(
                "Unhandled error [req=%s] %s %s",
                request_id, request.method, request.url.path,
            )
            raise
        duration_ms = (time.perf_counter() - start) * 1000
        if response.status_code >= 500:
            app.state.metrics["errors"] += 1
        logger.info(
            "[req=%s] %s %s -> %s (%.1fms)",
            request_id,
            request.method,
            request.url.path,
            response.status_code,
            duration_ms,
        )
        return response

    @app.get("/health")
    async def health():
        return {"status": "ok", "service": title}

    @app.get("/metrics")
    async def metrics():
        return {"service": title, **app.state.metrics}

    return app
