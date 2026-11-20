"""
VisionTrack ML Service — Image Utility Functions.

Provides helpers for decoding base64-encoded images and validating image
quality before they are fed into the face-recognition pipeline.
"""

import base64
import logging

import cv2
import numpy as np

logger = logging.getLogger(__name__)

# ── Quality-check constants ──────────────────────────────────────────────
MIN_DIMENSION = 64            # pixels – minimum width / height
BLUR_THRESHOLD = 50.0         # Laplacian variance below this → blurry
BRIGHTNESS_LOW = 40.0         # mean pixel value below this → too dark
BRIGHTNESS_HIGH = 220.0       # mean pixel value above this → too bright


def decode_base64_image(base64_str: str) -> np.ndarray:
    """Decode a base64-encoded image string into a BGR numpy array.

    Parameters
    ----------
    base64_str : str
        Raw base64 string (may optionally include a ``data:image/…;base64,``
        prefix which will be stripped automatically).

    Returns
    -------
    np.ndarray
        The decoded image in BGR colour space (OpenCV convention).

    Raises
    ------
    ValueError
        If the string cannot be decoded or the resulting bytes are not a
        valid image.
    """
    # Strip the optional data-URI prefix (e.g. "data:image/jpeg;base64,")
    if "," in base64_str:
        base64_str = base64_str.split(",", 1)[1]

    try:
        image_bytes = base64.b64decode(base64_str)
    except Exception as exc:
        raise ValueError(f"Invalid base64 encoding: {exc}") from exc

    # Convert raw bytes → numpy array → BGR image
    np_array = np.frombuffer(image_bytes, dtype=np.uint8)
    image = cv2.imdecode(np_array, cv2.IMREAD_COLOR)

    if image is None:
        raise ValueError(
            "Failed to decode image — the data is not a supported image format."
        )

    logger.debug("Decoded base64 image: %dx%d", image.shape[1], image.shape[0])
    return image


def validate_image_quality(image: np.ndarray) -> dict:
    """Run lightweight quality checks on an image.

    Checks performed:
    1. **Minimum dimensions** – both width and height must be ≥ 64 px.
    2. **Blur detection** – Laplacian variance below ``BLUR_THRESHOLD``
       indicates a blurry image.
    3. **Brightness** – mean pixel intensity that is too low or too high
       suggests poor lighting conditions.

    Parameters
    ----------
    image : np.ndarray
        BGR image (as returned by :func:`decode_base64_image`).

    Returns
    -------
    dict
        ``{"valid": bool, "issues": list[str], "width": int, "height": int}``
    """
    height, width = image.shape[:2]
    issues: list[str] = []

    # 1. Dimension check
    if width < MIN_DIMENSION or height < MIN_DIMENSION:
        issues.append(
            f"Image too small ({width}x{height}); minimum is {MIN_DIMENSION}x{MIN_DIMENSION}."
        )

    # 2. Blur detection via Laplacian variance
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
    if laplacian_var < BLUR_THRESHOLD:
        issues.append(
            f"Image appears blurry (Laplacian variance {laplacian_var:.1f} < {BLUR_THRESHOLD})."
        )

    # 3. Brightness check
    mean_brightness = float(gray.mean())
    if mean_brightness < BRIGHTNESS_LOW:
        issues.append(
            f"Image too dark (mean brightness {mean_brightness:.1f} < {BRIGHTNESS_LOW})."
        )
    elif mean_brightness > BRIGHTNESS_HIGH:
        issues.append(
            f"Image too bright (mean brightness {mean_brightness:.1f} > {BRIGHTNESS_HIGH})."
        )

    return {
        "valid": len(issues) == 0,
        "issues": issues,
        "width": width,
        "height": height,
    }
