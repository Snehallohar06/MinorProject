"""
VisionTrack Face Recognition ML Service — FastAPI Application.

Endpoints:
  GET  /health                   → service & model health check (503 if model unloaded)
  GET  /api/v1/model/status      → detailed model loading and execution providers status
  POST /api/v1/face/detect       → detect faces and return bounding boxes & landmarks
  POST /api/v1/face/embedding    → generate 512-d normalized face embedding
  POST /api/v1/face/enroll       → enroll a student face (returns embedding)
  POST /api/v1/face/recognize    → recognise a student from enrolled embeddings
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.models.schemas import (
    DetectRequest,
    DetectResponse,
    EmbeddingRequest,
    EmbeddingResponse,
    EnrollRequest,
    EnrollResponse,
    FaceBox,
    HealthResponse,
    ModelStatusResponse,
    RecognizeRequest,
    RecognizeResponse,
)
from app.services.face_service import (
    compare_embeddings,
    detect_and_align,
    generate_embedding,
    get_model_status,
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
#  HEALTH & MODEL STATUS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check(response: Response):
    """Return current service health and model readiness.

    A running FastAPI server is NOT considered healthy unless the required models
    are successfully loaded. Returns HTTP 503 if model is not loaded.
    """
    loaded = is_model_loaded()
    if not loaded:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return HealthResponse(
            status="unhealthy",
            model_loaded=False,
            model_name=settings.MODEL_NAME,
            detection_model="RetinaFace",
            recognition_model="ArcFace",
            version=APP_VERSION,
        )

    return HealthResponse(
        status="healthy",
        model_loaded=True,
        model_name=settings.MODEL_NAME,
        detection_model="RetinaFace",
        recognition_model="ArcFace",
        version=APP_VERSION,
    )


@app.get("/api/v1/model/status", response_model=ModelStatusResponse, tags=["Health"])
async def model_status():
    """Return detailed status of the underlying Deep Learning models."""
    info = get_model_status()
    return ModelStatusResponse(
        status=info["status"],
        model_loaded=info["model_loaded"],
        model_name=info["model_name"],
        detection_model=info["detection_model"],
        recognition_model=info["recognition_model"],
        providers=info["providers"],
        embedding_dimension=info["embedding_dimension"],
        threshold=info["threshold"],
        version=APP_VERSION,
    )


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#  FACE DETECTION
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

@app.post(
    "/api/v1/face/detect",
    response_model=DetectResponse,
    tags=["Face Recognition"],
)
async def detect_faces(request: DetectRequest):
    """Detect faces in an image and return bounding boxes and landmarks."""
    try:
        image = decode_base64_image(request.image)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    quality = validate_image_quality(image)
    if not quality["valid"]:
        return DetectResponse(
            success=False,
            face_detected=False,
            face_count=0,
            faces=[],
            message=f"Image quality issues: {'; '.join(quality['issues'])}",
        )

    try:
        faces = detect_and_align(image)
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    face_boxes: list[FaceBox] = []
    for f in faces:
        bbox = f.bbox.tolist() if hasattr(f, "bbox") and f.bbox is not None else []
        score = float(f.det_score) if hasattr(f, "det_score") and f.det_score is not None else 0.0
        landmarks = f.kps.tolist() if hasattr(f, "kps") and f.kps is not None else None
        face_boxes.append(FaceBox(bbox=bbox, score=round(score, 4), landmarks=landmarks))

    return DetectResponse(
        success=True,
        face_detected=len(faces) > 0,
        face_count=len(faces),
        faces=face_boxes,
        message=f"Detected {len(faces)} face(s)." if len(faces) > 0 else "No face detected.",
    )


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#  FACE EMBEDDING
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

@app.post(
    "/api/v1/face/embedding",
    response_model=EmbeddingResponse,
    tags=["Face Recognition"],
)
async def generate_face_embedding(request: EmbeddingRequest):
    """Generate 512-dimensional ArcFace normalized embedding vector."""
    try:
        image = decode_base64_image(request.image)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    quality = validate_image_quality(image)
    if not quality["valid"]:
        return EmbeddingResponse(
            success=False,
            face_detected=False,
            face_count=0,
            embedding=None,
            embedding_dim=512,
            message=f"Image quality issues: {'; '.join(quality['issues'])}",
        )

    try:
        embedding, face_count = generate_embedding(image)
    except ValueError as exc:
        return EmbeddingResponse(
            success=False,
            face_detected="No face" not in str(exc),
            face_count=0 if "No face" in str(exc) else -1,
            embedding=None,
            embedding_dim=512,
            message=str(exc),
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return EmbeddingResponse(
        success=True,
        face_detected=True,
        face_count=face_count,
        embedding=embedding.tolist(),
        embedding_dim=len(embedding),
        message="Face embedding generated successfully.",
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
