"""
VisionTrack ML Service — Core Face Analysis Service.

Wraps InsightFace's ``FaceAnalysis`` pipeline to provide:
  • face detection & alignment
  • 512-d ArcFace embedding generation
  • cosine-similarity matching against enrolled embeddings

The model is loaded **once** at startup and reused across all requests.
"""

from __future__ import annotations

import logging
from typing import Any

import numpy as np
from numpy.linalg import norm

from app.config import settings

logger = logging.getLogger(__name__)

# ── Module-level singleton ───────────────────────────────────────────────
_face_app: Any | None = None
_model_loaded: bool = False


# ── Lifecycle ────────────────────────────────────────────────────────────

def load_model() -> None:
    """Initialise the InsightFace FaceAnalysis model.

    Downloads ``buffalo_l`` (~300 MB) on first run and prepares the
    detection / recognition pipeline.  This function is idempotent — it
    will not reload a model that is already in memory.
    """
    global _face_app, _model_loaded  # noqa: PLW0603

    if _model_loaded and _face_app is not None:
        logger.info("Model already loaded — skipping re-initialisation.")
        return

    try:
        import insightface  # import here so the rest of the module stays testable
        from insightface.app import FaceAnalysis

        logger.info(
            "Loading InsightFace model '%s' with providers %s …",
            settings.MODEL_NAME,
            settings.ALLOWED_PROVIDERS,
        )

        _face_app = FaceAnalysis(
            name=settings.MODEL_NAME,
            providers=settings.ALLOWED_PROVIDERS,
        )
        _face_app.prepare(ctx_id=0, det_size=(640, 640))

        _model_loaded = True
        logger.info("InsightFace model '%s' loaded successfully.", settings.MODEL_NAME)

    except Exception:
        _model_loaded = False
        logger.exception("Failed to load InsightFace model.")
        raise


def is_model_loaded() -> bool:
    """Return ``True`` if the face-analysis model is ready for inference."""
    return _model_loaded


def get_model_status() -> dict:
    """Return detailed status information about loaded models and runtime providers."""
    providers = []
    if _face_app is not None and hasattr(_face_app, "models"):
        for sub_name, sub_model in _face_app.models.items():
            if hasattr(sub_model, "session") and hasattr(sub_model.session, "get_providers"):
                providers = sub_model.session.get_providers()
                break

    return {
        "status": "healthy" if _model_loaded else "unhealthy",
        "model_loaded": _model_loaded,
        "model_name": settings.MODEL_NAME,
        "detection_model": "RetinaFace",
        "recognition_model": "ArcFace",
        "providers": providers or settings.ALLOWED_PROVIDERS,
        "embedding_dimension": 512,
        "threshold": settings.RECOGNITION_THRESHOLD,
    }


# ── Detection & Alignment ───────────────────────────────────────────────

def detect_and_align(image: np.ndarray) -> list:
    """Run face detection + alignment on a BGR image.

    Parameters
    ----------
    image : np.ndarray
        Input image in BGR colour space.

    Returns
    -------
    list
        A list of ``insightface.app.common.Face`` objects.  Each object
        carries bounding-box coordinates, landmarks, and an embedding
        (once the recognition model has executed).

    Raises
    ------
    RuntimeError
        If the model has not been loaded yet.
    """
    if not _model_loaded or _face_app is None:
        raise RuntimeError(
            "Face analysis model is not loaded. Call load_model() first."
        )

    faces = _face_app.get(image)
    logger.debug("Detected %d face(s) in the input image.", len(faces))
    return faces


# ── Embedding Generation ────────────────────────────────────────────────

def generate_embedding(image: np.ndarray) -> tuple[np.ndarray, int]:
    """Detect faces and return the ArcFace embedding for a single face.

    Parameters
    ----------
    image : np.ndarray
        BGR image expected to contain exactly one face.

    Returns
    -------
    tuple[np.ndarray, int]
        ``(embedding, face_count)`` where *embedding* is a 512-d float32
        vector and *face_count* is the total number of faces detected.

    Raises
    ------
    ValueError
        If zero or more than one face is detected in the image.
    RuntimeError
        If the model is not loaded.
    """
    faces = detect_and_align(image)
    face_count = len(faces)

    if face_count == 0:
        raise ValueError("No face detected in the image.")

    if face_count > 1:
        raise ValueError(
            f"Multiple faces detected ({face_count}). "
            "Please provide an image containing exactly one face."
        )

    face = faces[0]
    embedding = getattr(face, "normed_embedding", None)
    if embedding is None:
        embedding = face.embedding
        if embedding is not None:
            norm = np.linalg.norm(embedding)
            if norm > 0:
                embedding = (embedding / norm).astype(np.float32)

    if embedding is None:
        raise RuntimeError(
            "Face detected but embedding generation failed — "
            "the recognition model may not have executed."
        )

    logger.debug("Generated embedding with shape %s.", embedding.shape)
    return embedding, face_count


# ── Similarity Matching ─────────────────────────────────────────────────

def compare_embeddings(
    embedding: np.ndarray,
    enrolled_embeddings: dict[str, list[float]],
    threshold: float | None = None,
) -> tuple[str | None, float]:
    """Compare an embedding against a dictionary of enrolled embeddings.

    Uses **cosine similarity**: ``dot(a, b) / (‖a‖ · ‖b‖)``.

    Parameters
    ----------
    embedding : np.ndarray
        The 512-d query embedding.
    enrolled_embeddings : dict[str, list[float]]
        Mapping of ``student_id`` → enrolled embedding vector.
    threshold : float, optional
        Minimum similarity required for a positive match.  Defaults to
        ``settings.RECOGNITION_THRESHOLD``.

    Returns
    -------
    tuple[str | None, float]
        ``(best_student_id, best_similarity)`` if the best score exceeds
        the threshold, otherwise ``(None, best_similarity)``.  When
        *enrolled_embeddings* is empty the similarity is ``0.0``.
    """
    if threshold is None:
        threshold = settings.RECOGNITION_THRESHOLD

    best_student_id: str | None = None
    best_similarity: float = 0.0

    # Normalise the query vector once
    embedding = embedding.astype(np.float64)
    emb_norm = norm(embedding)
    if emb_norm == 0:
        logger.warning("Query embedding has zero norm — cannot compute similarity.")
        return None, 0.0

    for student_id, enrolled_list in enrolled_embeddings.items():
        enrolled = np.array(enrolled_list, dtype=np.float64)
        enrolled_norm = norm(enrolled)

        if enrolled_norm == 0:
            continue

        similarity = float(np.dot(embedding, enrolled) / (emb_norm * enrolled_norm))

        if similarity > best_similarity:
            best_similarity = similarity
            best_student_id = student_id

    logger.debug(
        "Best match: student_id=%s, similarity=%.4f (threshold=%.4f)",
        best_student_id,
        best_similarity,
        threshold,
    )

    if best_similarity >= threshold:
        return best_student_id, best_similarity

    return None, best_similarity
