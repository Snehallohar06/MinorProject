"""
VisionTrack Face Recognition ML Service — FastAPI Application.

Endpoints:
  GET  /health                   → service & model health check
  POST /api/v1/face/enroll       → enroll a student face (returns embedding)
  POST /api/v1/face/recognize    → recognise a student from enrolled embeddings
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.models.schemas import (
    EnrollRequest,
    EnrollResponse,
    HealthResponse,
    RecognizeRequest,
    RecognizeResponse,
)
from app.services.face_service import (
    compare_embeddings,
    generate_embedding,
    is_model_loaded,
    load_model,
)
from app.utils.image_utils import decode_base64_image, validate_image_quality

# ── Logging setup ────────────────────────────────────────────────────────
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO),
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# ── Application version ─────────────────────────────────────────────────
APP_VERSION = "1.0.0"


# ── Lifespan (startup / shutdown) ────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load the InsightFace model once at startup."""
    logger.info("Starting VisionTrack ML Service v%s …", APP_VERSION)
    try:
        load_model()
        logger.info("Model loaded — service is ready to accept requests.")
    except Exception:
        logger.exception(
            "⚠️  Model failed to load. The service will start but /health "
            "will report model_loaded=false and inference endpoints will "
            "return 500 errors."
        )
    yield
    logger.info("Shutting down VisionTrack ML Service.")


# ── FastAPI app ──────────────────────────────────────────────────────────
app = FastAPI(
    title="VisionTrack Face Recognition ML Service",
    description=(
        "Provides face detection, embedding generation, and recognition "
        "powered by InsightFace (RetinaFace + ArcFace) on ONNX Runtime."
    ),
    version=APP_VERSION,
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#  HEALTH
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Return current service health and model readiness."""
    return HealthResponse(
        status="healthy" if is_model_loaded() else "degraded",
        model_loaded=is_model_loaded(),
        model_name=settings.MODEL_NAME,
        detection_model="RetinaFace",
        recognition_model="ArcFace",
        version=APP_VERSION,
    )


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#  ENROLL
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

@app.post(
    "/api/v1/face/enroll",
    response_model=EnrollResponse,
    tags=["Face Recognition"],
)
async def enroll_face(request: EnrollRequest):
    """Enroll a student's face and return its ArcFace embedding."""

    # 1. Decode image ─────────────────────────────────────────────────────
    try:
        image = decode_base64_image(request.image)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    # 2. Validate image quality ───────────────────────────────────────────
    quality = validate_image_quality(image)
    if not quality["valid"]:
        return EnrollResponse(
            success=False,
            student_id=request.student_id,
            message=f"Image quality issues: {'; '.join(quality['issues'])}",
            embedding=None,
            face_detected=False,
            face_count=0,
        )

    # 3. Generate embedding ───────────────────────────────────────────────
    try:
        embedding, face_count = generate_embedding(image)
    except ValueError as exc:
        # No face or multiple faces
        logger.warning("Enrollment failed for %s: %s", request.student_id, exc)
        return EnrollResponse(
            success=False,
            student_id=request.student_id,
            message=str(exc),
            embedding=None,
            face_detected="No face" not in str(exc),
            face_count=0 if "No face" in str(exc) else -1,
        )
    except RuntimeError as exc:
        logger.error("Model error during enrollment: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    logger.info(
        "Enrollment successful for student %s (embedding dim=%d).",
        request.student_id,
        len(embedding),
    )

    return EnrollResponse(
        success=True,
        student_id=request.student_id,
        message="Face enrolled successfully.",
        embedding=embedding.tolist(),
        face_detected=True,
        face_count=face_count,
    )


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#  RECOGNIZE
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

@app.post(
    "/api/v1/face/recognize",
    response_model=RecognizeResponse,
    tags=["Face Recognition"],
)
async def recognize_face(request: RecognizeRequest):
    """Identify a student by comparing their face against enrolled embeddings."""

    # 1. Decode image ─────────────────────────────────────────────────────
    try:
        image = decode_base64_image(request.image)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    # 2. Generate embedding for the probe image ───────────────────────────
    try:
        embedding, face_count = generate_embedding(image)
    except ValueError as exc:
        logger.warning("Recognition failed: %s", exc)
        return RecognizeResponse(
            success=False,
            matched=False,
            student_id=None,
            similarity=0.0,
            message=str(exc),
            face_detected="No face" not in str(exc),
            face_count=0 if "No face" in str(exc) else -1,
        )
    except RuntimeError as exc:
        logger.error("Model error during recognition: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    # 3. Compare against enrolled embeddings ──────────────────────────────
    if not request.enrolled_embeddings:
        return RecognizeResponse(
            success=True,
            matched=False,
            student_id=None,
            similarity=0.0,
            message="No enrolled embeddings provided for comparison.",
            face_detected=True,
            face_count=face_count,
        )

    matched_id, similarity = compare_embeddings(
        embedding,
        request.enrolled_embeddings,
        threshold=settings.RECOGNITION_THRESHOLD,
    )

    if matched_id is not None:
        logger.info(
            "Recognition match: student_id=%s, similarity=%.4f",
            matched_id,
            similarity,
        )
        return RecognizeResponse(
            success=True,
            matched=True,
            student_id=matched_id,
            similarity=round(similarity, 4),
            message=f"Matched student {matched_id} with similarity {similarity:.4f}.",
            face_detected=True,
            face_count=face_count,
        )

    logger.info("No match found. Best similarity: %.4f", similarity)
    return RecognizeResponse(
        success=True,
        matched=False,
        student_id=None,
        similarity=round(similarity, 4),
        message=f"No match found. Best similarity {similarity:.4f} is below threshold.",
        face_detected=True,
        face_count=face_count,
    )
