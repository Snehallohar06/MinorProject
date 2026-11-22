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


# ── Face Detection ───────────────────────────────────────────────────────

class FaceBox(BaseModel):
    """Detected face bounding box and landmarks."""

    bbox: list[float] = Field(..., description="[x1, y1, x2, y2] coordinates")
    score: float = Field(..., description="Detection confidence score")
    landmarks: list[list[float]] | None = Field(
        default=None,
        description="Facial landmark 2D coordinates [[x, y], ...]",
    )


class DetectRequest(BaseModel):
    """Payload for face detection."""

    image: str = Field(
        ...,
        description="Base64-encoded image (JPEG / PNG).",
    )


class DetectResponse(BaseModel):
    """Result of face detection."""

    success: bool
    face_detected: bool
    face_count: int
    faces: list[FaceBox] = Field(default_factory=list)
    message: str


# ── Face Embedding ───────────────────────────────────────────────────────

class EmbeddingRequest(BaseModel):
    """Payload to generate 512-d embedding vector for an image containing one face."""

    image: str = Field(
        ...,
        description="Base64-encoded image (JPEG / PNG).",
    )


class EmbeddingResponse(BaseModel):
    """Result of face embedding generation."""

    success: bool
    face_detected: bool
    face_count: int
    embedding: list[float] | None = None
    embedding_dim: int = 512
    message: str


# ── Health & Model Status ────────────────────────────────────────────────

class HealthResponse(BaseModel):
    """Service health / readiness probe response."""

    status: str
    model_loaded: bool
    model_name: str
    detection_model: str
    recognition_model: str
    version: str


class ModelStatusResponse(BaseModel):
    """Detailed model status."""

    status: str
    model_loaded: bool
    model_name: str
    detection_model: str
    recognition_model: str
    providers: list[str]
    embedding_dimension: int
    threshold: float
    version: str
