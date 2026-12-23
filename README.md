# Tamper-Evident Log Service (MERN)

An append-only log service that links entries with SHA-256 hash chaining, so that changes to recorded data can be detected. Each entry stores the hash of the entry before it.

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
| Frontend | React 18, Axios, Bootstrap |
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
cd backend && npm install
cd ../frontend && npm install
```

Copy `backend/.env.example` to `backend/.env` and set `API_KEY`.

## Running

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm start
```

The API runs on port 5000 and the dashboard on port 3000.

## Limitations

- Read and verify endpoints are public.
- Deleting the newest entries, or rewriting the whole chain with direct database access, is not detected. Storing the latest hash somewhere external would address this.

## Screenshots / demo

_To be added once the application runs._

## AI development experience

I planned to use Code0 but could not because of login issues, so I did not use it for this project. I used Claude to review the code, fix bugs, test the API and draft this README.
