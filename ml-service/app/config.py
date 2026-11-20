"""
VisionTrack ML Service — Configuration Module.

All settings are sourced from environment variables with sensible defaults.
"""

import os


class Settings:
    """Application-wide configuration loaded from environment variables."""

    # ── Server ───────────────────────────────────────────────────────────
    ML_SERVICE_HOST: str = os.getenv("ML_SERVICE_HOST", "0.0.0.0")
    ML_SERVICE_PORT: int = int(os.getenv("ML_SERVICE_PORT", "8001"))

    # ── InsightFace Model ────────────────────────────────────────────────
    MODEL_NAME: str = os.getenv("INSIGHTFACE_MODEL", "buffalo_l")

    # ── Thresholds ───────────────────────────────────────────────────────
    DETECTION_THRESHOLD: float = float(os.getenv("DETECTION_THRESHOLD", "0.5"))
    RECOGNITION_THRESHOLD: float = float(os.getenv("RECOGNITION_THRESHOLD", "0.4"))

    # ── Image Constraints ────────────────────────────────────────────────
    MAX_IMAGE_SIZE_MB: int = int(os.getenv("MAX_IMAGE_SIZE_MB", "10"))

    # ── ONNX Runtime Execution Providers ─────────────────────────────────
    # Add "CUDAExecutionProvider" *before* CPU when a compatible GPU is available.
    ALLOWED_PROVIDERS: list[str] = ["CPUExecutionProvider"]

    # ── Logging ──────────────────────────────────────────────────────────
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")


settings = Settings()
