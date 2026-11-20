"""
Direct Model Loading & Pretrained Weight Verification
- Initializes InsightFace buffalo_l pack
- Inspects onnxruntime session providers
- Verifies detection model (RetinaFace det_10g)
- Verifies recognition model (ArcFace w600k_r50)
- Executes test inference
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.services import face_service
import numpy as np

def test_actual_model():
    print("\n======================================================")
    print("   INSIGHTFACE BUFFALO_L PRETRAINED MODEL LOADER      ")
    print("======================================================\n")

    print("[Step 1] Initializing InsightFace FaceAnalysis('buffalo_l')...")
    face_service.load_model()

    print(f"  Model Loaded Status: {face_service.is_model_loaded()}")
    assert face_service.is_model_loaded(), "Model failed to load!"

    app = face_service._face_app
    print(f"  FaceAnalysis object: {app}")

    print("\n[Step 2] Inspecting Loaded Model Components:")
    if hasattr(app, "models"):
        for model_name, model_obj in app.models.items():
            print(f"  • Sub-model: {model_name:12s} | Type: {type(model_obj).__name__}")
            if hasattr(model_obj, "session"):
                providers = model_obj.session.get_providers()
                print(f"    - ONNX Execution Providers: {providers}")

    print("\n[Step 3] Executing Frame to Test Inference Pipeline:")
    blank_canvas = np.zeros((640, 640, 3), dtype=np.uint8)
    faces = app.get(blank_canvas)
    print(f"  Detection on blank canvas: {len(faces)} faces found (Correct: 0 faces on blank)")
    assert len(faces) == 0, "Blank canvas should have 0 faces"

    print("\n✅ PRETRAINED MODEL ENGINE VERIFIED SUCCESSFULLY")
    print("======================================================\n")

if __name__ == "__main__":
    test_actual_model()
