# VisionTrack Biometric Face Recognition API — Contract for Person 2

## Overview

This document describes the backend API endpoints for face recognition, implemented by Person 1. Person 2 should use these endpoints to integrate face recognition into the Transport Staff scanner and boarding/departure workflows.

**All endpoints are on the Node.js backend** (`http://localhost:5000/api`).  
**The Python ML service is internal** — do NOT call it directly from the frontend.

---

## Authentication

All endpoints require a valid JWT Bearer token.

```
Authorization: Bearer <jwt_token>
```

Tokens are obtained from `POST /api/auth/login`.

---

## Endpoints

### 1. Face Recognition (for Transport Scanner)

**`POST /api/biometrics/recognize`**

**Roles:** `admin`, `staff`

**Purpose:** Identify a student from a captured face image by comparing against all enrolled student embeddings.

**Request Body:**
```json
{
  "image": "<base64_encoded_image_string>",
  "busId": "BUS-01"  // optional, for context
}
```

The `image` field must be a base64-encoded JPEG or PNG image (without the `data:image/...;base64,` prefix — strip it before sending, or the backend strips it).

**Success Response (200) — Match Found:**
```json
{
  "success": true,
  "message": "Student identified successfully",
  "data": {
    "matched": true,
    "student": {
      "id": "MITVPU-2024-CSE-042",
      "name": "Aryan Kulkarni",
      "course": "B.Tech Computer Science and Engineering (CSE)",
      "department": "School of Computing",
      "assignedBus": "BUS-01",
      "assignedRoute": "Route 01",
      "pickupStop": "Vimantal Gate",
      "biometricStatus": "Enrolled",
      "status": "Active",
      "avatar": "https://..."
    },
    "similarity": 0.78,
    "method": "ArcFace Recognition",
    "confidence": "78.0%"
  }
}
```

**Success Response (200) — No Match:**
```json
{
  "success": true,
  "message": "No matching student found. Unknown face.",
  "data": {
    "matched": false,
    "student": null,
    "similarity": 0.21,
    "method": "ArcFace Recognition",
    "confidence": "21.0%"
  }
}
```

**Error Responses:**

| Status | Condition | Response |
|--------|-----------|----------|
| 400 | No image provided | `{ "success": false, "message": "Image is required" }` |
| 400 | No face detected | `{ "success": false, "message": "No face detected in image..." }` |
| 400 | Multiple faces | `{ "success": false, "message": "Multiple faces detected..." }` |
| 404 | No enrolled students | `{ "success": false, "message": "No enrolled students found..." }` |
| 503 | ML service unavailable | `{ "success": false, "message": "Face recognition service is currently unavailable..." }` |
| 401 | No/invalid token | `{ "success": false, "message": "Not authorized..." }` |
| 403 | Wrong role | `{ "success": false, "message": "Access denied..." }` |

### 2. Face Enrollment (Admin Only)

**`POST /api/biometrics/enroll`**

**Roles:** `admin` only

**Request Body:**
```json
{
  "studentId": "MITVPU-2024-CSE-042",
  "image": "<base64_encoded_image_string>"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Face enrollment successful for student Aryan Kulkarni",
  "data": {
    "studentId": "MITVPU-2024-CSE-042",
    "studentName": "Aryan Kulkarni",
    "biometricStatus": "Enrolled",
    "enrolledAt": "2026-11-20T18:30:00.000Z",
    "modelVersion": "buffalo_l"
  }
}
```

### 3. Get Enrollment Status

**`GET /api/biometrics/status/:studentId`**

**Roles:** `admin`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Enrollment status retrieved",
  "data": {
    "enrolled": true,
    "studentId": "MITVPU-2024-CSE-042",
    "enrolledAt": "2026-11-20T18:30:00.000Z",
    "modelVersion": "buffalo_l",
    "enrolledByName": "Dr. Robert Vance"
  }
}
```

### 4. Delete Enrollment (Admin Only)

**`DELETE /api/biometrics/enroll/:studentId`**

**Roles:** `admin`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Biometric enrollment deleted for student MITVPU-2024-CSE-042"
}
```

### 5. Biometric Statistics

**`GET /api/biometrics/stats`**

**Roles:** `admin`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Biometric statistics retrieved",
  "data": {
    "totalStudents": 25,
    "totalEnrolled": 18,
    "totalPending": 7,
    "enrollmentPercentage": 72.0
  }
}
```

---

## Integration Guide for Person 2

### Transport Staff Scanner Flow

1. Staff opens the Face ID Scanner page
2. Webcam captures a frame
3. Frontend sends the base64 image to `POST /api/biometrics/recognize`
4. If `matched: true`:
   - Display student details from `data.student`
   - Use `data.student.id` as the studentId for boarding record creation
   - Use `data.confidence` and `"ArcFace Recognition"` as the method for boarding records
   - Proceed with boarding/departure workflow
5. If `matched: false`:
   - Display "Unknown Person" alert
   - Show `data.similarity` for transparency
   - Alert driver/attendant

### Boarding Record Integration

When creating a boarding record after successful recognition, use:

```javascript
{
  studentId: recognitionResult.data.student.id,
  busId: currentBusId,
  stopName: currentStop,
  method: 'ArcFace Recognition',
  confidence: recognitionResult.data.confidence
}
```

### Image Format

- Capture from webcam using `<canvas>.toDataURL('image/jpeg', 0.8)`
- Strip the `data:image/jpeg;base64,` prefix before sending:
  ```javascript
  const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
  ```
- Recommended resolution: 640x480 or higher
- JPEG quality 0.8 is sufficient

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `ML_SERVICE_URL` | `http://localhost:8001` | Python ML service URL |
| `BIOMETRIC_ENCRYPTION_KEY` | dev default | 64-char hex key for AES-256-GCM |

---

## ML Service Startup (for Development)

The ML service must be running for enrollment and recognition to work.

```bash
cd ml-service
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

First run downloads the InsightFace `buffalo_l` model pack (~300MB).

---

## Known Limitations

1. **No liveness detection** — The system uses RetinaFace + ArcFace only. It cannot detect spoofing via photos/videos. This should be documented in the UI.
2. **CPU inference latency** — Recognition takes 1-3 seconds per image on CPU. Consider caching or batching for high-throughput scenarios.
3. **Threshold** — Default cosine similarity threshold is 0.4. Can be adjusted via `RECOGNITION_THRESHOLD` environment variable on the ML service.

---

## Do NOT Modify

- The ML service endpoints or model selection
- The biometric controller logic
- The BiometricRecord model schema
- The encryption/decryption implementation

If you need changes to the API contract, coordinate with Person 1.
