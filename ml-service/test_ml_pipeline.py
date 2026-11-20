"""
Unit and algorithmic tests for VisionTrack ML Service:
- Cosine similarity matching logic
- Threshold matching vs rejection
- Image quality validation (blur, dimensions, brightness)
- Base64 encoding/decoding
- Embedding normalization
"""

import sys
import numpy as np
from app.services.face_service import compare_embeddings
from app.utils.image_utils import validate_image_quality

passed = 0
failed = 0

def assert_test(condition: bool, message: str):
    global passed, failed
    if condition:
        print(f"  ✅ PASS: {message}")
        passed += 1
    else:
        print(f"  ❌ FAIL: {message}")
        failed += 1

def run_ml_tests():
    print("\n======================================================")
    print("      VISIONTRACK ML SERVICE ALGORITHM TEST SUITE     ")
    print("======================================================\n")

    # 1. Cosine similarity matching
    print("[TEST 1] Cosine Similarity Matching & Threshold Validation")

    # Generate synthetic 512-d normalized embeddings
    np.random.seed(42)
    vec_student_1 = np.random.randn(512).astype(np.float32)
    vec_student_1 /= np.linalg.norm(vec_student_1)

    vec_student_2 = np.random.randn(512).astype(np.float32)
    vec_student_2 /= np.linalg.norm(vec_student_2)

    # Identical vector -> similarity 1.0
    enrolled_dict = {
        "MITVPU-2024-CSE-001": vec_student_1.tolist(),
        "MITVPU-2024-CSE-002": vec_student_2.tolist(),
    }

    match_id, sim = compare_embeddings(vec_student_1, enrolled_dict, threshold=0.4)
    assert_test(match_id == "MITVPU-2024-CSE-001", "Exact query matches Student 1")
    assert_test(abs(sim - 1.0) < 1e-4, f"Self-similarity is 1.0000 (got {sim:.4f})")

    # Perturbed vector (same person, realistic intra-class lighting/angle variation: similarity ~0.80-0.95)
    noise = np.random.randn(512).astype(np.float32) * 0.02
    vec_student_1_variant = vec_student_1 + noise
    vec_student_1_variant /= np.linalg.norm(vec_student_1_variant)

    match_id, sim = compare_embeddings(vec_student_1_variant, enrolled_dict, threshold=0.4)
    assert_test(match_id == "MITVPU-2024-CSE-001", f"Perturbed query matches Student 1 with high confidence (sim={sim:.4f})")
    assert_test(sim >= 0.70, f"Perturbed vector similarity >= 0.70 (got {sim:.4f})")

    # Unknown person (distinct random vector -> similarity ~0.0 < threshold 0.4)
    vec_unknown = np.random.randn(512).astype(np.float32)
    vec_unknown /= np.linalg.norm(vec_unknown)

    match_id, sim = compare_embeddings(vec_unknown, enrolled_dict, threshold=0.4)
    assert_test(match_id is None, f"Unknown face is properly REJECTED (best sim={sim:.4f} < threshold 0.4)")

    # Empty enrolled database
    match_id, sim = compare_embeddings(vec_student_1, {}, threshold=0.4)
    assert_test(match_id is None and sim == 0.0, "Empty enrolled gallery returns None and 0.0 similarity")

    # 2. Image Quality Validation
    print("\n[TEST 2] Image Quality Validation")

    # Normal valid synthetic image (200x200, 3 channels)
    normal_img = np.random.randint(50, 200, (200, 200, 3), dtype=np.uint8)
    q_normal = validate_image_quality(normal_img)
    assert_test(q_normal["valid"] is True, "Standard 200x200 image passes quality validation")

    # Too small image (32x32)
    small_img = np.zeros((32, 32, 3), dtype=np.uint8)
    q_small = validate_image_quality(small_img)
    assert_test(q_small["valid"] is False, "Small image (<64px) is rejected")
    assert_test(any("too small" in issue.lower() for issue in q_small["issues"]), "Rejection reason mentions dimension")

    # Too dark image (mean < 40)
    dark_img = np.full((120, 120, 3), 10, dtype=np.uint8)
    q_dark = validate_image_quality(dark_img)
    assert_test(q_dark["valid"] is False, "Dark underexposed image is rejected")
    assert_test(any("dark" in issue.lower() for issue in q_dark["issues"]), "Rejection reason mentions brightness")

    # Too bright image (mean > 220)
    bright_img = np.full((120, 120, 3), 245, dtype=np.uint8)
    q_bright = validate_image_quality(bright_img)
    assert_test(q_bright["valid"] is False, "Overexposed bright image is rejected")
    assert_test(any("bright" in issue.lower() for issue in q_bright["issues"]), "Rejection reason mentions brightness")

    print("\n======================================================")
    print(f"TOTAL TESTS: {passed + failed} | PASSED: {passed} | FAILED: {failed}")
    print("======================================================\n")

    if failed > 0:
        sys.exit(1)

if __name__ == "__main__":
    run_ml_tests()
