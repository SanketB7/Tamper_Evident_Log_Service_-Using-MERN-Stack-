# Tamper-Evident Log Service (MERN)

An append-only log service that links entries with SHA-256 hash chaining, so that changes to recorded data can be detected. Each entry stores the hash of the entry before it.

> **Project status: work in progress.** The core design is in place, but the application does not yet run end to end. See [Known issues](#known-issues).

## Features

- Append-only REST API (no update or delete routes)
- SHA-256 hash chain over sequence, actor, action, payload and previous hash
- Full-chain verification endpoint
- API key required to create entries
- Input validation, plus Helmet security headers
- React dashboard to view, create and verify entries

## Technologies

| Layer | Tools |
|---|---|
| Frontend | React 18, Axios, React Router, React-Bootstrap |
| Backend | Node.js, Express 5, express-validator, Helmet, CORS |
| Database | MongoDB with Mongoose 9 |
| Hashing | Node.js `crypto` (SHA-256) |

## Architecture

```mermaid
flowchart LR
  UI[React dashboard] -->|HTTP / JSON| API[Express routes]
  API --> MW[API key and validation]
  MW --> LS[Log service]
  LS --> HS[Hash service]
  LS --> DB[(MongoDB)]
```

Each entry is hashed as `sequence|actor|action|payload|previousHash`. The first entry uses 64 zeros as its previous hash.

### API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/logs` | List entries (paginated) |
| GET | `/api/logs/latest` | Latest entries |
| GET | `/api/logs/count` | Total number of entries |
| GET | `/api/logs/verify` | Verify the whole chain |
| GET | `/api/logs/status` | Chain summary |
| GET | `/api/logs/sequence/:sequence` | One entry |
| POST | `/api/logs` | Create an entry (API key required) |

## Setup

Prerequisites: Node.js (a version supported by Mongoose 9), npm, and MongoDB (local or Atlas).

```bash
git clone https://github.com/SanketB7/Tamper_Evident_Log_Service_-Using-MERN-Stack-.git
cd Tamper_Evident_Log_Service_-Using-MERN-Stack-
npm install
cd backend && npm install
cd ../frontend && npm install
npm install react-router-dom react-bootstrap bootstrap
```

Create `backend/.env`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tamper_evident_log
API_KEY=replace-with-a-long-random-value
```

## Running

These are the intended steps. They will work once the known issues are fixed.

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm start
```

The API runs on port 5000 and the dashboard on port 3000.

## Known issues

- `backend/server.js` and `.gitignore` contain unresolved merge conflict markers, so the server does not start.
- `routes/logRoutes.js` uses `LogEntry` without importing it.
- Creating an entry fails: `entryHash` is required but empty at validation, and the pre-save hook expects a `next` callback that Mongoose 9 does not pass.
- Nested payload values are left out of the hash, and `createdAt` is not hashed, so changes to them go undetected.
- Immutability is not enforced at the model or database level.
- The frontend has missing imports and undefined handlers, and no proxy to the backend.
- The API has a hard-coded fallback key, and read endpoints are public.

## Screenshots / demo

_To be added once the application runs._

## AI development experience (Code0)

_[Describe in your own words how you used Code0: what you asked for, what it produced, and what you had to check or fix.]_

### Tasks where Code0 was used

1. _[Task, what you asked, what happened]_
2. _[Task, what you asked, what happened]_
3. _[Task, what you asked, what happened]_
