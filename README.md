<div align="center">

# Algora

### A focused, full-stack coding practice platform with a built-in multi-language judge.

Practice problems, run code as a guest, submit solutions, track progress, and manage the platform from a dedicated admin console.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_Algora-b7ff5a?style=for-the-badge&logo=render&logoColor=111111)](https://algora-wxez.onrender.com/)
[![API Health](https://img.shields.io/badge/API-Health_Check-161b22?style=for-the-badge)](https://algora-wxez.onrender.com/health)


</div>

## About the project

Algora is an online judge built for deliberate coding practice. It combines a responsive React interface with an Express API, persistent user progress, role-based administration, and local compiler-backed execution for JavaScript, C++17, and Java.

Unlike a UI-only clone, Algora implements the complete practice loop: browse a problem, write and run code, evaluate a submission against hidden cases, save the result, and update the leaderboard.

## Highlights

- **Three-language judge** — execute JavaScript, C++17, and Java with compile, runtime, code-size, and output limits.
- **Guest-friendly practice** — browse the problem library and run code against visible cases or custom input without an account.
- **AI chat** — ask Gemini 3.5 Flash-Lite about your current problem and editor code.
- **Persistent submissions** — authenticated users can submit against visible and hidden test cases, review recent attempts, and build a solved archive.
- **Progress and rankings** — personal dashboard, submission history, acceptance statistics, and a public leaderboard based on unique problems solved.
- **Admin workspace** — create, edit, and delete problems, validate reference solutions before publishing, view platform metrics, and manage admin accounts.
- **Cookie-based authentication** — JWT sessions use HTTP-only cookies, role checks, password hashing, and Redis-backed logout invalidation.
- **Responsive product UI** — a focused dark interface built with React and Tailwind CSS for desktop and mobile.
- **Deployment-ready** — one Docker image builds the frontend, serves it through Express, and includes the C++ and Java toolchains required by the judge.

## How it works

```mermaid
flowchart LR
    A[Browser] --> B[React + Vite]
    B -->|JSON API + HTTP-only cookie| C[Express API]
    C --> D[(MongoDB)]
    C --> E[(Redis)]
    C -->|AI chat| J[Gemini 3.5 Flash-Lite]
    C --> F[Submission Judge]
    F --> G[Node.js]
    F --> H[g++ / C++17]
    F --> I[javac + java]
```

In development, Vite and Express run as separate processes. In production, Express serves the compiled React application and the API from the same origin.

## Getting started

### Prerequisites

- Node.js **20.19 or newer** and npm
- A MongoDB database
- A Redis instance
- `g++` and JDK 17 if you want to run all supported languages directly on your machine

Docker users do not need to install the C++ or Java toolchains locally; they are included in the image.

### 1. Clone and install

```bash
git clone https://github.com/SatyamRaj1905/Algora.git
cd Algora
npm run install:all
```

### 2. Create local environment files

```bash
test -f Backend/.env || cp Backend/.env.example Backend/.env
```

Configure `Backend/.env` with your services and secrets. Shell variables and deployment secrets take priority.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | Express port; defaults to `3000` |
| `FRONTEND_URL` | Yes for local development | Allowed frontend origin, normally `http://localhost:5173` |
| `DB_CONNECT_STRING` | Yes | MongoDB connection string |
| `JWT_KEY` | Yes | Private key used to sign authentication tokens |
| `GOOGLE_API_KEY` | For AI chat | Server-side Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) |
| `REDIS_URL` | Recommended | Complete Redis connection URL |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASS`, `REDIS_TLS` | Alternative | Discrete Redis settings when `REDIS_URL` is not used |
| `NODE_ENV` | Yes | Use `development` locally and `production` in deployment |

Vite defaults to the local API during development. To override it, put the following in `Frontend/.env.development.local` and change the URL as needed.

```env
VITE_API_URL=http://localhost:3000
```

Never commit real database URLs, passwords, or signing keys.

### 3. Start the application

Run the backend and frontend in separate terminals from the project root:

```bash
# Terminal 1
npm run dev:backend
```

```bash
# Terminal 2
npm run dev:frontend
```

Open [http://localhost:5173](http://localhost:5173). The API is available at [http://localhost:3000](http://localhost:3000), and its readiness endpoint is `/health`.

### 4. Create the first admin

Add these private values to `Backend/.env`.

```env
ADMIN_FIRST_NAME=YourName
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Use-A-Strong-Password
```

Then run:

```bash
npm run seed:admin --prefix Backend
```

The command creates a new admin or promotes the matching existing account.

## Run with Docker

Build from the repository root because the Dockerfile copies both `Backend/` and `Frontend/`:

```bash
docker build -t algora .
docker run --name algora --env-file Backend/.env -p 3000:3000 algora
```

Open [http://localhost:3000](http://localhost:3000). MongoDB and Redis remain external services and must be reachable using the values in `Backend/.env`.

## Useful commands

| Command | Description |
| --- | --- |
| `npm run install:all` | Install backend and frontend dependencies |
| `npm run dev:backend` | Start Express with Node's watch mode |
| `npm run dev:frontend` | Start the Vite development server |
| `npm run build` | Create the production frontend bundle |
| `npm start` | Start the backend in production-style mode |
| `npm test` | Run the backend Node test command |
| `npm run seed:admin --prefix Backend` | Create or promote the first admin |

## API overview

| Access | Method | Endpoint | Purpose |
| --- | --- | --- | --- |
| Public | `GET` | `/health` | Report API, MongoDB, and Redis readiness |
| Public | `POST` | `/user/register` | Create a user account |
| Public | `POST` | `/user/login` | Sign in as a user |
| Public | `GET` | `/user/leaderboard` | View the top users by unique solves |
| Public | `GET` | `/problem/getAllProblem` | Browse published problems |
| Public | `GET` | `/problem/problemById/:id` | Load a problem workspace |
| Public | `POST` | `/problem/chat/:id` | Ask about the current editor code and problem, limited to five requests per IP per minute |
| Public | `POST` | `/submission/run/:id` | Run code with visible cases or custom input |
| User | `GET` | `/user/me` | Load the authenticated profile and statistics |
| User | `POST` | `/submission/submit/:id` | Judge and save a submission |
| User | `GET` | `/submission/history` | Load the latest 100 submissions |
| Admin | `POST` | `/problem/create` | Validate and publish a problem |
| Admin | `PUT` | `/problem/update/:id` | Update an existing problem |
| Admin | `DELETE` | `/problem/delete/:id` | Delete a problem and related records |

Authenticated routes use the HTTP-only `token` cookie issued during login.

## Project structure

```text
Algora/
├── Backend/
│   ├── scripts/             # Admin bootstrap scripts
│   └── src/
│       ├── config/          # MongoDB and Redis connections
│       ├── controllers/     # Auth, problems, and submissions
│       ├── middlewares/     # User and admin authorization
│       ├── models/          # Mongoose schemas
│       ├── routes/          # Express routers
│       └── utils/           # Validation and code execution
├── Frontend/
│   └── src/
│       ├── components/      # Shared UI and route guards
│       ├── context/         # Authentication state
│       ├── pages/           # Public, user, and admin screens
│       └── api/             # Fetch client
├── Dockerfile               # Full-stack image and judge toolchains
├── render.yaml              # Render Blueprint configuration
└── package.json             # Root development commands
```

## Deployment

The included `render.yaml` defines a Docker web service with a `/health` check. For a Render Blueprint deployment:

1. Push the repository to GitHub.
2. Create a new Render Blueprint from the repository.
3. Enter `DB_CONNECT_STRING`, `REDIS_URL` and `GOOGLE_API_KEY` as secret environment variables. For an existing service, [add the new key manually](setup.md#production-on-render).
4. Let Render generate `JWT_KEY` and build the root `Dockerfile`.
5. Confirm that `/health` reports the API, database, and Redis as connected.

Production frontend requests are same-origin, so a separate frontend deployment is not required.

## Execution safety

Algora is an educational project. The judge uses child processes with compile-time, runtime, source-size, and output limits, and the Docker image runs as a non-root user. It is **not** a hardened, per-submission sandbox for hostile public workloads. A production-scale public judge should isolate executions with dedicated workers and stronger OS-level sandboxing.

## Contributing

Issues and pull requests are welcome. Keep changes focused, avoid committing secrets, and verify the frontend build and backend test command before opening a pull request.

---

<div align="center">

Built by [Satyam Raj](https://github.com/SatyamRaj1905) · [View the live project](https://algora-wxez.onrender.com/)

</div>
