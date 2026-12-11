# VisionTrack — Vision-Based Student Monitoring & Campus Transit System

[![VisionTrack CI/CD Pipeline](https://github.com/Snehallohar06/MinorProject/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/Snehallohar06/MinorProject/actions/workflows/ci-cd.yml)

> **MIT Vishwaprayag University (MIT-VPU), Solapur**  
> An intelligent university bus tracking, fleet operations, and biometric student boarding verification platform built with **React**, **Node.js/Express**, **MongoDB**, **Socket.IO**, and **InsightFace (FastAPI)**.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Option 1: Run with Docker Compose](#option-1-run-with-docker-compose)
  - [Option 2: Run Locally (Manual Setup)](#option-2-run-locally-manual-setup)
- [Demo Credentials](#demo-credentials)
- [API Endpoints & Documentation](#api-endpoints--documentation)
- [Testing](#testing)
- [CI/CD Pipeline](#cicd-pipeline)

---

## Overview

**VisionTrack** digitizes campus transportation safety and student attendance monitoring by combining:

1. **Automated Biometric Verification** — Edge-ready face enrollment and recognition (`RetinaFace` detection + 512-d `ArcFace` embeddings via InsightFace) with **AES-256-GCM** encrypted biometric storage in MongoDB.
2. **Real-Time Fleet & Route Visibility** — Live bus tracking maps powered by Leaflet, corridor stop schedules, and instant **Socket.IO** boarding/arrival alerts.
3. **Role-Based Portals** — Tailored dashboards and access controls for **Administrators**, **Transport Staff**, **Parents / Guardians**, and **University Students**.

---

## Key Features

### Role-Based Access & Dashboards
- **Administrator (`/admin`)**: Fleet-wide overview, student enrollment & biometric status management, academic program catalogue management, travel analytics, and system settings.
- **Transport Staff (`/staff`)**: Assigned bus dashboard, passenger manifests, stop schedules, live route telemetry, and biometric boarding verification scanner.
- **Parent / Guardian (`/parent`)**: Ward boarding confirmation, assigned bus live status, pickup timings, driver contacts, and parent self-registration with password recovery support.
- **University Student (`/student`)**: Personal transport pass, seat allocation, live bus tracking, and boarding/departure history.

### Core Modules
- **AI Face Enrollment & Scanner (`/face-enrollment`, `/attendance`)**: Webcam capture or image upload to enroll students (`POST /api/biometrics/enroll`) and identify boarding students (`POST /api/biometrics/recognize`).
- **Advanced Student Directory (`/students`)**: Multi-field search (name, university ID, email, pickup stop, specialization) combined with Department, Academic Course, Year, Semester, Status, and Assigned Bus filters.
- **Bus & Manifest Management (`/buses`, `/manifest`)**: Route corridor management, vehicle/driver assignments, capacity monitoring, and bus-wise student manifests.
- **Live GPS Tracking (`/tracking`)**: Interactive OpenStreetMap/Leaflet transit map displaying Solapur bus corridors, waypoints, and vehicle status.
- **Boarding Records & Analytics (`/boarding-records`, `/reports`)**: Live check-in/departure logs and Recharts visualizations for transport utilization.
- **UI/UX**: Light and Dark themes (`ThemeToggle`), responsive desktop/tablet/mobile layouts, and GPU-accelerated CSS transit animations.

---

## Architecture

```mermaid
flowchart LR
    Client["React + Vite Frontend\n(:5173 dev / :3000 Docker Nginx)"]
    API["Node.js + Express + Socket.IO API\n(:5000)"]
    DB["MongoDB Database\n(:27017)"]
    ML["FastAPI + InsightFace ML Service\n(:8001)"]

    Client -->|"REST API (JWT) & Socket.IO"| API
    API -->|"Mongoose ODM\n(AES-256-GCM Biometrics)"| DB
    API -->|"Internal HTTP\n/api/v1/face/*"| ML
```

> **Note:** The frontend communicates exclusively with the Node.js backend (`/api`), which coordinates authentication, database persistence, Socket.IO notifications, and internal calls to the Python `dl-service`.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, React Router v6, Leaflet & React-Leaflet, Recharts, Lucide React, Socket.IO Client |
| **Backend** | Node.js (ES Modules), Express 4, Mongoose 8, Socket.IO 4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser` |
| **Database** | MongoDB 7 (with optional `mongodb-memory-server` fallback for local development when `USE_IN_MEMORY_DB=auto`) |
| **ML / DL Service** | Python, FastAPI, Uvicorn, InsightFace (`buffalo_l` — RetinaFace + ArcFace), ONNX Runtime, OpenCV, NumPy, Pydantic |
| **DevOps & Proxy** | Docker, Docker Compose, Nginx (serves built SPA and proxies `/api/` to backend) |

---

## Project Structure

```text
MinorProject/
├── .github/workflows/ci-cd.yml     # GitHub Actions CI/CD pipeline (Tests, Docker, GHCR CD)
├── docker-compose.yml              # Multi-container orchestration (mongo, backend, frontend, dl-service)
├── backend/                        # Node.js + Express + Socket.IO REST API
│   ├── config/                     # MongoDB connection (db.js) & database seeder (seed.js)
│   ├── controllers/                # Route business logic & AES-256-GCM biometric encryption
│   ├── docs/                       # Biometric API specification (BIOMETRIC_API.md)
│   ├── middlewares/                # Auth, RBAC, validation & error handling middlewares
│   ├── models/                     # Mongoose schemas (User, Student, Bus, BiometricRecord, etc.)
│   ├── postman/                    # Postman collection (VisionTrack_API_Collection.json)
│   ├── routes/                     # Modular API routes mounted under /api
│   ├── test/                       # API, security, and workflow test scripts
│   ├── utils/                      # JWT helpers, notifications & Socket.IO instance
│   ├── .env.example                # Backend environment template
│   ├── Dockerfile
│   └── server.js
├── dl-service/                     # Python FastAPI facial recognition microservice
│   ├── app/                        # FastAPI app, schemas, image utils & InsightFace service
│   ├── download_buffalo_l.py       # Script to pre-download buffalo_l model pack
│   ├── requirements.txt            # Python dependencies
│   ├── .env.example                # ML service environment template
│   └── README.md                   # Detailed ML service endpoint documentation
└── frontend/                       # React + Vite + Tailwind CSS client
    ├── src/
    │   ├── components/             # Layout, Auth modals, ThemeToggle, reusable UI components
    │   ├── context/                # AuthContext, TransportContext, NotificationContext, ThemeContext
    │   ├── data/                   # Initial university departments, courses & route reference data
    │   ├── pages/                  # Role dashboards, Student directory, Face scanner, Tracking, Reports
    │   ├── routes/                 # ProtectedRoute & RoleGuard routing configuration
    │   ├── App.jsx
    │   └── index.css               # Tailwind layers, glassmorphism tokens & transit keyframes
    ├── Dockerfile                  # Multi-stage Node build + Nginx serving stage
    ├── nginx.conf
    └── package.json
```

---

## Getting Started

### Option 1: Run with Docker Compose

Docker Compose builds and starts **MongoDB**, **DL Service (`:8001`)**, **Backend (`:5000`)**, and **Frontend (`:3000`)** automatically with `AUTO_SEED=true`.

1. **Prerequisites**: Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) (with Docker Compose).
2. **Start containers** from the project root:
   ```bash
   docker compose up --build
   ```
3. **Access the application**:
   - **Frontend**: `http://localhost:3000`
   - **Backend Health Check**: `http://localhost:5000/api/health`
   - **DL Service Health & Docs**: `http://localhost:8001/health` (`http://localhost:8001/docs`)

---

### Option 2: Run Locally (Manual Setup)

#### Prerequisites
- **Node.js** v20+ and **npm**
- **MongoDB** running locally on `mongodb://127.0.0.1:27017/visiontrack` *(optional in development — `USE_IN_MEMORY_DB=auto` starts an in-memory MongoDB server automatically if local MongoDB is unreachable)*
- **Python** 3.10+ *(required only for `dl-service` face recognition)*

#### 1. Start the Backend Server

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (using `backend/.env.example` as reference):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/visiontrack
JWT_SECRET=replace_with_your_own_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
AUTO_SEED=true
USE_IN_MEMORY_DB=auto
ML_SERVICE_URL=http://localhost:8001
BIOMETRIC_ENCRYPTION_KEY=replace_with_a_64_character_hex_key
```

Start the backend:

```bash
npm run dev
```

*(Optional manual database seed: `npm run seed`)*

#### 2. Start the Frontend Client

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` (pointing to `http://localhost:5000/api` by default, or configurable via `VITE_API_URL`).

#### 3. Start the Face Recognition ML Service (`dl-service`)

Open a new terminal:

```bash
cd dl-service
python -m venv .venv

# Windows:
.venv\Scripts\activate
# Linux / macOS:
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

Interactive FastAPI docs will be available at `http://localhost:8001/docs`.  
> **Note:** On first startup, InsightFace automatically downloads the `buffalo_l` model pack (~300 MB), which requires an internet connection.

---

## Demo Credentials

When seeded (`AUTO_SEED=true`), the login page provides one-click login cards as well as form login for four campus roles:

| Role | Email | Username / ID | Password |
|---|---|---|---|
| **Administrator** | `admin@mitvpu.ac.in` | `admin` | `password123` |
| **Transport Staff** | `transport@mitvpu.ac.in` | `staff` | `password123` |
| **Parent / Guardian** | `ananya.kulkarni@example.com` | `parent` | `password123` |
| **University Student** | `aryan.k@student.mitvpu.ac.in` | `MITVPU-2024-CSE-042` | `password123` |

---

## API Endpoints & Documentation

All backend routes are mounted under `/api` (default `http://localhost:5000/api`):

- **Health**: `GET /api/health`
- **Core & Academic**: `/api/auth`, `/api/users`, `/api/students`, `/api/courses`, `/api/departments`, `/api/parents`, `/api/notifications`, `/` (dashboard endpoints)
- **Biometrics**: `/api/biometrics` (`POST /api/biometrics/enroll`, `POST /api/biometrics/recognize`) — see [backend/docs/BIOMETRIC_API.md](backend/docs/BIOMETRIC_API.md)
- **Fleet & Operations**: `/api/buses`, `/api/routes`, `/api/trips`, `/api/boarding`, `/api/departure`, `/api/boarding-records`, `/api/attendance`, `/api/tracking`, `/api/staff`, `/api/reports`, `/api/manifests`, `/api/settings`
- **Postman Collection**: Import [backend/postman/VisionTrack_API_Collection.json](backend/postman/VisionTrack_API_Collection.json)

---

## Testing

### Backend Test Suites
```bash
cd backend
npm run test:api        # End-to-end API runner
npm run test:security   # Biometric & parent security checks
```

### ML Service Tests
```bash
cd dl-service
python test_model_load.py
python test_dl_pipeline.py
```

### Frontend Production Build Verification
```bash
cd frontend
npm run build
```

---

## CI/CD Pipeline

The repository includes an automated **GitHub Actions CI/CD** workflow at [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml) triggered on pushes to `main`, `backend-1`, and `frontend`, pull requests to `main`, and manual runs (`workflow_dispatch`).

| Stage / Job | What It Runs |
|---|---|
| **`frontend-ci`** | Installs dependencies (`npm ci`), builds the React + Vite production bundle, verifies `dist/index.html`, and uploads the `frontend-dist` artifact. |
| **`backend-ci`** | Spins up a live `mongo:7` service container; runs biometric AES-256-GCM & parent RBAC security tests (`test:security`), offline ML resilience tests, the 26-endpoint live API test suite (`test:api`), and the password suite (`passwordSuite.js`). |
| **`dl-service-ci`** | Sets up Python 3.11 + OpenCV/ONNX libs, compiles FastAPI modules, verifies `app.main` initialization, and runs cosine similarity & image validation tests (`test_dl_pipeline.py`, `test_validation_scenarios.py`). |
| **`docker-build-and-push`** | Validates `docker-compose.yml` and builds all 3 containers (`frontend`, `backend`, `dl-service`) with BuildKit GHA layer caching. On `push` to `main`, automatically publishes tagged images to **GitHub Container Registry (`ghcr.io`)**. |
| **`cd-deploy`** | Runs on `main` after container publishing completes, posts an optional rollout trigger if `DEPLOY_WEBHOOK_URL` secret is configured, and writes a deployment summary to GitHub Actions. |

---

<p align="center">
  <strong>VisionTrack</strong> • MIT Vishwaprayag University (MIT-VPU), Solapur
</p>
