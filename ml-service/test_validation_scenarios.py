"""
Validation Scenarios Test Script
Tests edge-case images:
1. No face image (blank/landscape)
2. Small image (< 64px)
3. Poor lighting (very dark image)
4. Overexposed image (very bright image)
5. Corrupted / invalid base64 image data
"""

import sys
import os
import base64
import numpy as np
import cv2

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.utils.image_utils import decode_base64_image, validate_image_quality

def run_validation_scenarios():
    print("\n======================================================")
    print("   VISIONTRACK FACE VALIDATION SCENARIO TESTS         ")
    print("======================================================\n")

    # 1. Invalid Base64 format
    print("[Case 1] Corrupted / Non-image Base64 string:")
    try:
        decode_base64_image("not_a_valid_base64_string!!!")
        print("  ❌ FAIL: Should have raised ValueError")
    except ValueError as e:
        print(f"  ✅ PASS: Caught expected error -> '{e}'")

    # 2. Very small image (32x32)
    print("\n[Case 2] Very Small Image (32x32 px):")
    tiny_img = np.zeros((32, 32, 3), dtype=np.uint8)
    q_tiny = validate_image_quality(tiny_img)
    print(f"  Validation result: valid={q_tiny['valid']}, issues={q_tiny['issues']}")
    assert not q_tiny["valid"]
    print("  ✅ PASS: Image smaller than 64x64 properly rejected.")

    # 3. Poor lighting - Underexposed / Very dark image
    print("\n[Case 3] Poor Lighting - Underexposed Image (Mean brightness = 15):")
    dark_img = np.full((300, 300, 3), 15, dtype=np.uint8)
    q_dark = validate_image_quality(dark_img)
    print(f"  Validation result: valid={q_dark['valid']}, issues={q_dark['issues']}")
    assert not q_dark["valid"]
    print("  ✅ PASS: Underexposed image rejected with brightness warning.")

    # 4. Poor lighting - Overexposed / Very bright image
    print("\n[Case 4] Poor Lighting - Overexposed Image (Mean brightness = 245):")
    bright_img = np.full((300, 300, 3), 245, dtype=np.uint8)
    q_bright = validate_image_quality(bright_img)
    print(f"  Validation result: valid={q_bright['valid']}, issues={q_bright['issues']}")
    assert not q_bright["valid"]
    print("  ✅ PASS: Overexposed image rejected with brightness warning.")

    # 5. Non-face image (Landscape / Noise texture, 400x400)
    print("\n[Case 5] Valid dimensions (400x400) but no face present:")
    noise_img = np.random.randint(60, 180, (400, 400, 3), dtype=np.uint8)
    q_noise = validate_image_quality(noise_img)
    print(f"  Quality checks: valid={q_noise['valid']} (dimension & brightness OK for DL pipeline pass)")
    assert q_noise["valid"]
    print("  ✅ PASS: Quality checks passed to allow RetinaFace face detection to evaluate face presence.")

    print("\n======================================================")
    print("   ALL IMAGE VALIDATION TESTS COMPLETED SUCCESSFULLY  ")
    print("======================================================\n")

if __name__ == "__main__":
    run_validation_scenarios()
