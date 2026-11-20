"""
VisionTrack Live Deep Learning Model Inference Verification Suite
Uses real human faces from the dataset:
  - Person 1 (P1): Face 0 cropped from 't1' image
  - Person 2 (P2): Face 1 cropped from 't1' image (Unknown Impostor)
  - Full 't1' image: Multi-face scenario (6 faces detected)
  - Solid gray image: No-face scenario

Verifies:
  1. FastAPI /health model_loaded == True, detection_model == RetinaFace, recognition_model == ArcFace
  2. Real enrollment via /api/v1/face/enroll -> RetinaFace landmark detection & ArcFace 512-d unit embedding
  3. Real recognition via /api/v1/face/recognize -> Cosine similarity matching >= 0.40 (1.0 self-match)
  4. Real intra-person lighting/exposure variation -> Cosine similarity >= 0.80, matched: True
  5. Unknown person rejection -> matched: False, student_id: None, similarity < 0.40 (actual ~0.059)
  6. Multi-face rejection -> 200 with success: False and message 'Multiple faces detected'
  7. No-face rejection -> 200 with success: False and message 'No face detected'
"""

import cv2
import base64
import requests
import numpy as np
import insightface.data

ML_SERVICE_URL = "http://127.0.0.1:8001"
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

def cv2_to_base64(img_bgr) -> str:
    _, buffer = cv2.imencode('.jpg', img_bgr, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    return base64.b64encode(buffer).decode('utf-8')

def run_live_verification():
    print("\n" + "=" * 68)
    print("   VISIONTRACK LIVE PRETRAINED MODEL DEEP LEARNING VERIFICATION   ")
    print("=" * 68 + "\n")

    # ── Test 1: Service Health & Pretrained Model State ──
    print("[TEST 1] Python ML Service Health & Pretrained Model Initialization")
    health_res = requests.get(f"{ML_SERVICE_URL}/health", timeout=10)
    assert_test(health_res.status_code == 200, f"/health responded with HTTP 200 (got {health_res.status_code})")
    health_data = health_res.json()
    assert_test(health_data.get("status") == "healthy", f"Service status is 'healthy' (got {health_data.get('status')})")
    assert_test(health_data.get("model_loaded") is True, f"Pretrained Buffalo_L models loaded: {health_data.get('model_loaded')}")
    assert_test(health_data.get("detection_model") == "RetinaFace", f"RetinaFace detector active: {health_data.get('detection_model')}")
    assert_test(health_data.get("recognition_model") == "ArcFace", f"ArcFace recognizer active: {health_data.get('recognition_model')}")

    # ── Crop Single Faces from Dataset ──
    full_img = insightface.data.get_image('t1')
    h, w = full_img.shape[:2]

    # Person 1 (bbox approx [466, 268, 573, 415])
    p1 = full_img[int(max(0, 268-60)):int(min(h, 415+60)), int(max(0, 466-60)):int(min(w, 573+60))]
    # Person 2 (bbox approx [745, 338, 845, 479])
    p2 = full_img[int(max(0, 338-60)):int(min(h, 479+60)), int(max(0, 745-60)):int(min(w, 845+60))]

    b64_p1 = cv2_to_base64(p1)
    b64_p2 = cv2_to_base64(p2)

    # ── Test 2: Real Face Enrollment (Person 1) ──
    print("\n[TEST 2] RetinaFace Detection & ArcFace 512-d Embedding Generation")
    student_id = "MITVPU-2026-CSE-001"
    enroll_payload = {
        "student_id": student_id,
        "image": b64_p1
    }
    enroll_res = requests.post(f"{ML_SERVICE_URL}/api/v1/face/enroll", json=enroll_payload, timeout=15)
    assert_test(enroll_res.status_code == 200, f"Enrollment returned HTTP 200")
    enroll_data = enroll_res.json()
    assert_test(enroll_data.get("success") is True, f"Enrollment success is True ({enroll_data.get('message')})")
    assert_test(enroll_data.get("face_detected") is True, f"RetinaFace face_detected flag is True")
    assert_test(enroll_data.get("face_count") == 1, f"RetinaFace single-face constraint verified (count = {enroll_data.get('face_count')})")
    
    embedding1 = enroll_data.get("embedding", [])
    assert_test(len(embedding1) == 512, f"ArcFace generated exactly 512-d embedding (length = {len(embedding1)})")
    
    # Check L2 normalization of returned embedding
    norm = np.linalg.norm(np.array(embedding1, dtype=np.float32))
    assert_test(abs(norm - 1.0) < 0.01, f"Embedding is strictly unit-normalized (norm = {norm:.4f})")

    # ── Test 3: Real Face Recognition (Same Person) ──
    print("\n[TEST 3] Real Face Recognition (Positive Match - Genuine Candidate)")
    enrolled_dict = {
        student_id: embedding1
    }
    rec_payload = {
        "image": b64_p1,
        "enrolled_embeddings": enrolled_dict
    }
    rec_res = requests.post(f"{ML_SERVICE_URL}/api/v1/face/recognize", json=rec_payload, timeout=15)
    assert_test(rec_res.status_code == 200, f"Recognition returned HTTP 200")
    rec_data = rec_res.json()
    assert_test(rec_data.get("matched") is True, f"Face successfully matched enrolled student")
    assert_test(rec_data.get("student_id") == student_id, f"Identified correct student ID: {rec_data.get('student_id')}")
    sim_self = rec_data.get("similarity", 0)
    assert_test(abs(sim_self - 1.0) < 1e-4, f"Self-similarity is exactly 1.0000 (got {sim_self:.4f})")

    # ── Test 4: Realistic Intra-Person Variance (Lighting/Exposure Shift) ──
    print("\n[TEST 4] Intra-Person Recognition under Realistic Variation")
    p1_var = cv2.convertScaleAbs(p1, alpha=1.06, beta=6)
    b64_p1_var = cv2_to_base64(p1_var)
    rec_var_payload = {
        "image": b64_p1_var,
        "enrolled_embeddings": enrolled_dict
    }
    rec_var_res = requests.post(f"{ML_SERVICE_URL}/api/v1/face/recognize", json=rec_var_payload, timeout=15)
    assert_test(rec_var_res.status_code == 200, f"Recognition under variation returned HTTP 200")
    rec_var_data = rec_var_res.json()
    assert_test(rec_var_data.get("matched") is True, f"Identified same student under lighting variation")
    sim_var = rec_var_data.get("similarity", 0)
    assert_test(sim_var >= 0.80, f"Intra-person cosine similarity >= 0.80 (got {sim_var:.4f})")

    # ── Test 5: Unknown Person Rejection (Different Human Face) ──
    print("\n[TEST 5] Unknown Person Rejection (Negative Impostor Candidate)")
    rec_unknown_payload = {
        "image": b64_p2,
        "enrolled_embeddings": enrolled_dict
    }
    rec_unknown_res = requests.post(f"{ML_SERVICE_URL}/api/v1/face/recognize", json=rec_unknown_payload, timeout=15)
    assert_test(rec_unknown_res.status_code == 200, f"Unknown face query returned HTTP 200")
    rec_unknown_data = rec_unknown_res.json()
    assert_test(rec_unknown_data.get("matched") is False, f"Unknown person correctly rejected (matched == False)")
    assert_test(rec_unknown_data.get("student_id") is None, f"No student ID attributed (student_id == None)")
    sim_impostor = rec_unknown_data.get("similarity", 0)
    print(f"  ℹ️ Impostor cosine similarity: {sim_impostor:.4f} (Threshold: 0.40)")
    assert_test(sim_impostor < 0.40, f"Impostor similarity strictly below 0.40 threshold (got {sim_impostor:.4f})")
    margin = sim_var - sim_impostor
    print(f"  ℹ️ Separation margin between genuine and impostor: {margin:.4f}")
    assert_test(margin > 0.60, f"Clear separation margin between genuine and impostor (> 0.60, got {margin:.4f})")

    # ── Test 6: No Face Detected Scenario ──
    print("\n[TEST 6] Edge Case: No Face in Image")
    # Generate sharp non-face image that passes image quality check but contains no human face
    np.random.seed(123)
    sharp_non_face = np.random.randint(60, 200, (300, 300, 3), dtype=np.uint8)
    b64_non_face = cv2_to_base64(sharp_non_face)
    noface_res = requests.post(f"{ML_SERVICE_URL}/api/v1/face/enroll", json={"student_id": "TEST", "image": b64_non_face}, timeout=15)
    assert_test(noface_res.status_code == 200, f"Handled without server crash (HTTP 200)")
    noface_data = noface_res.json()
    assert_test(noface_data.get("success") is False, f"Enrollment rejected: success == False")
    assert_test("no face detected" in noface_data.get("message", "").lower(), f"Error message clearly indicates: {noface_data.get('message')}")

    # ── Test 7: Multiple Faces Detected Scenario ──
    print("\n[TEST 7] Edge Case: Multiple Faces in Single Image")
    b64_full = cv2_to_base64(full_img)
    multiface_res = requests.post(f"{ML_SERVICE_URL}/api/v1/face/enroll", json={"student_id": "TEST", "image": b64_full}, timeout=15)
    assert_test(multiface_res.status_code == 200, f"Handled without server crash (HTTP 200)")
    multiface_data = multiface_res.json()
    assert_test(multiface_data.get("success") is False, f"Enrollment rejected: success == False")
    assert_test("multiple faces detected" in multiface_data.get("message", "").lower(), f"Error message clearly specifies: {multiface_data.get('message')}")

    # ── Summary ──
    print("\n" + "=" * 68)
    print(f"LIVE DL INFERENCE RESULTS: {passed} PASSED / {failed} FAILED")
    print("=" * 68 + "\n")
    if failed > 0:
        exit(1)

if __name__ == "__main__":
    run_live_verification()
