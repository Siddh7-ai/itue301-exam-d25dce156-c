# MediSlot – Clinic Appointment Booking System

**Course:** ITUE301 Practical Examination (SET B)

## Project Structure

- `frontend/` – Client application source (`src/components`, `src/pages`, `src/context`, `src/services`, `src/assets`)
- `backend/` – Server application (`config`, `models`, `controllers`, `routes`, `middleware`, `events`, `listeners`, `seed`)

## Setup & Installation

### 1. Prerequisites
- **Node.js** (v18 or later recommended) and **npm**
- **MongoDB** (Community Server running locally on port `27017`, or a MongoDB connection URI)

### 2. MongoDB Local Setup
Ensure your local MongoDB service is running on `127.0.0.1:27017` before seeding or starting the backend server.

### 3. Backend Installation & Configuration
1. Navigate to the `backend` folder and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create `backend/.env` from `backend/.env.example`:
   ```bash
   copy .env.example .env
   ```
   *(On macOS/Linux, use `cp .env.example .env`.)*
3. Update `backend/.env` with your local values:
   - `PORT=5000`
   - `MONGO_URI=mongodb://127.0.0.1:27017/medislot`
   - `JWT_SECRET=<your_secure_secret>`
   - `TEST_DOCTOR_NAME`, `TEST_DOCTOR_EMAIL`, `TEST_DOCTOR_PASSWORD`, `TEST_DOCTOR_PHONE` (if seeding a test doctor login account)

### 4. Seed Commands (Doctors & Accounts)
Run these commands from the `backend/` directory:

- **Seed clinic doctor profiles** (idempotent; inserts 4 doctors if not already present):
  ```bash
  node seed/seedDoctors.js
  ```
- **Seed a test doctor login account** (idempotent; reads `TEST_DOCTOR_*` from `backend/.env`):
  ```bash
  npm run seed:doctor
  ```
  *(Set `TEST_DOCTOR_NAME` to match a seeded doctor such as `Dr. Aarav Mehta` so assigned appointments appear in the Doctor Panel.)*
- **Patient accounts**: Patient accounts are created via the **Register** tab on the Login page or by sending `POST /api/v1/auth/register` (no separate patient seed script is needed).

### 5. Frontend Installation
Navigate to the `frontend` folder and install dependencies:
```bash
cd frontend
npm install
```

### 6. Starting the Application
Open two terminals:

- **Start the backend** (from `backend/`):
  ```bash
  npm start
  # Or for auto-reload during development:
  npm run dev
  ```
- **Start the frontend** (from `frontend/`):
  ```bash
  npm run dev
  ```

### 7. Local URLs
- **Frontend Application**: `http://localhost:5173`
- **Backend API Base URL**: `http://localhost:5000/api/v1`
- **Health Check Endpoint**: `http://localhost:5000/api/v1/health`

## Bundle-Size Comparison (`DoctorPanel` Code Splitting)

Measured with `npm run build` (`vite build`):

| Build Mode | Main JS (Raw / Gzip) | Main CSS (Raw / Gzip) | `DoctorPanel` JS (Raw / Gzip) | `DoctorPanel` CSS (Raw / Gzip) |
|---|---|---|---|---|
| **Before** (Eager import baseline) | `347.87 kB` / `112.39 kB` | `14.83 kB` / `3.00 kB` | Not split (bundled in main) | Not split (bundled in main) |
| **After** (`React.lazy` + `Suspense`, latest build) | `347.32 kB` / `112.60 kB` | `15.08 kB` / `3.06 kB` | `7.51 kB` / `2.49 kB` | `3.34 kB` / `0.94 kB` |

Using `React.lazy` with `Suspense` isolates `DoctorPanel` into its own JavaScript and CSS chunks (`DoctorPanel-R4-4j40I.js` and `DoctorPanel-CmwLmVyf.css`) so patient sessions do not download doctor-only UI code unless `/doctor` is visited.

## Scaling Analysis

When MediSlot runs three backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent because each process holds its own isolated cache, requiring a shared Redis cache instead. Similarly, Node's `EventEmitter` only dispatches events inside the local process, so background jobs like reminders should move to Redis Pub/Sub, RabbitMQ, or another shared message broker. Under concurrent requests, two instances can simultaneously read the same slot as free and race to book it, which must be prevented at the database level with a unique compound index on active bookings and/or an atomic reservation/transaction strategy. Overall, backend instances must remain stateless and avoid relying on local process memory for shared application state.
