"""
VisionTrack ML Service — Pydantic Request / Response Schemas.

All API payloads are validated and serialised through the models defined here.
"""

from __future__ import annotations

from pydantic import BaseModel, Field


# ── Enrollment ───────────────────────────────────────────────────────────

class EnrollRequest(BaseModel):
    """Payload sent by the backend to enroll a student's face."""

    image: str = Field(
        ...,
        description="Base64-encoded image (JPEG / PNG). A data-URI prefix is accepted.",
    )
    student_id: str = Field(
        ...,
        description="Unique identifier of the student being enrolled.",
    )


class EnrollResponse(BaseModel):
    """Result of a face-enrollment attempt."""

    success: bool
    student_id: str
    message: str
    embedding: list[float] | None = Field(
        default=None,
        description="512-dimensional ArcFace embedding vector (present on success).",
    )
    face_detected: bool
    face_count: int


# ── Recognition ──────────────────────────────────────────────────────────

class RecognizeRequest(BaseModel):
    """Payload sent by the backend to identify a student from a photo."""

    image: str = Field(
        ...,
        description="Base64-encoded image (JPEG / PNG).",
    )
    enrolled_embeddings: dict[str, list[float]] = Field(
        ...,
        description="Mapping of student_id → 512-d embedding for all enrolled students.",
    )


class RecognizeResponse(BaseModel):
    """Result of a face-recognition attempt."""

    success: bool
    matched: bool
    student_id: str | None = None
    similarity: float = 0.0
    message: str
    face_detected: bool
    face_count: int


# ── Health ───────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    """Service health / readiness probe response."""

    status: str
    model_loaded: bool
    model_name: str
    detection_model: str
    recognition_model: str
    version: str
