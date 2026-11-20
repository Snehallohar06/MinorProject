# VisionTrack — Face Recognition ML Service

A standalone Python micro-service that provides **face detection**, **embedding generation**, and **face recognition** for the VisionTrack attendance system.

Built on top of [InsightFace](https://github.com/deepinsight/insightface) with ONNX Runtime inference.

---

## Model

| Component | Model | Details |
|---|---|---|
| **Detection** | RetinaFace | High-accuracy face detector with landmark alignment |
| **Recognition** | ArcFace | 512-dimensional embedding, state-of-the-art accuracy |
| **Bundle** | `buffalo_l` | Pre-packaged InsightFace model pack (~300 MB) |
| **Runtime** | ONNX Runtime | CPU by default; CUDA provider can be enabled for GPU |

### Licensing

* InsightFace library — **MIT License**
* `buffalo_l` model weights — **free for non-commercial / research use**. For commercial use, see the [InsightFace model zoo licence terms](https://github.com/deepinsight/insightface/tree/master/model_zoo).

---

## Installation

```bash
# 1. Create & activate a virtual environment (recommended)
python -m venv .venv
# Windows
.venv\Scripts\activate
# Linux / macOS
source .venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt
```

> **First-run note:** The first time the service starts it will automatically
> download the `buffalo_l` model pack (~300 MB) to `~/.insightface/models/`.
> Ensure you have an internet connection and sufficient disk space.

---

## Startup

```bash
cd ml-service
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

The interactive API docs are then available at:  
`http://localhost:8001/docs`

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `ML_SERVICE_HOST` | `0.0.0.0` | Bind address for the server |
| `ML_SERVICE_PORT` | `8001` | Listening port |
| `INSIGHTFACE_MODEL` | `buffalo_l` | InsightFace model pack name |
| `DETECTION_THRESHOLD` | `0.5` | Minimum confidence for face detection |
| `RECOGNITION_THRESHOLD` | `0.4` | Minimum cosine similarity for a positive match |
| `MAX_IMAGE_SIZE_MB` | `10` | Maximum accepted image size in megabytes |
| `LOG_LEVEL` | `INFO` | Python logging level (`DEBUG`, `INFO`, `WARNING`, …) |

---

## API Endpoints

### `GET /health`

Returns service health and model readiness.

**Response example:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "model_name": "buffalo_l",
  "detection_model": "RetinaFace",
  "recognition_model": "ArcFace",
  "version": "1.0.0"
}
```

---

### `POST /api/v1/face/enroll`

Enroll a student's face and retrieve the 512-d ArcFace embedding.

**Request body:**
```json
{
  "image": "<base64-encoded image>",
  "student_id": "STU-001"
}
```

**Response example:**
```json
{
  "success": true,
  "student_id": "STU-001",
  "message": "Face enrolled successfully.",
  "embedding": [0.0123, -0.0456, ...],
  "face_detected": true,
  "face_count": 1
}
```

---

### `POST /api/v1/face/recognize`

Identify a student by comparing their face against a dictionary of enrolled embeddings.

**Request body:**
```json
{
  "image": "<base64-encoded image>",
  "enrolled_embeddings": {
    "STU-001": [0.0123, -0.0456, ...],
    "STU-002": [0.0789, -0.0012, ...]
  }
}
```

**Response example:**
```json
{
  "success": true,
  "matched": true,
  "student_id": "STU-001",
  "similarity": 0.8721,
  "message": "Matched student STU-001 with similarity 0.8721.",
  "face_detected": true,
  "face_count": 1
}
```

---

## Known Limitations

| Area | Detail |
|---|---|
| **Liveness detection** | Not implemented — the service does not guard against spoofing with printed photos or screens. |
| **CPU inference latency** | Expect **1–3 seconds per image** on a modern CPU. Enable `CUDAExecutionProvider` for real-time performance on a compatible NVIDIA GPU. |
| **Single-face constraint** | Enroll and recognize endpoints require exactly **one** face per image. Multi-face images are rejected. |
| **Model download** | First startup requires an internet connection to fetch `buffalo_l` (~300 MB). |
| **Commercial use** | The `buffalo_l` model weights are free for non-commercial use only. |
