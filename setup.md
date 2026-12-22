# Algora AI chat setup

Open **Problems**, choose a problem and select **AI chat** beside **Problem statement**. On narrow screens, **Ask AI** above the editor jumps back to the chat. Guests and signed-in users can both ask questions.

Algora sends a request only when you press **Enter** or the send button. **Shift+Enter** adds a line. Selecting a suggested question fills the input so you can edit it first.

## Local setup

Run these commands from the repository root. Use Node.js 20.19 or newer, npm, MongoDB and Redis. JavaScript runs with Node. For C++ and Java execution, install a C++17 compiler and a JDK with `javac`, or use the project's Docker image.

### 1. Install dependencies and configure the backend

```sh
npm ci --prefix Backend
npm ci --prefix Frontend
test -f Backend/.env || cp Backend/.env.example Backend/.env
```

The API and admin seed script load `Backend/.env`. Shell variables and deployment secrets take priority. The command above preserves any existing credentials.

Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey). Put it in `Backend/.env` as `GOOGLE_API_KEY`. Never put it in the frontend or a `VITE_*` variable. Restart the backend after changing settings.

| Backend setting | What to use locally |
| --- | --- |
| `GOOGLE_API_KEY` | The Gemini API key. Without it, only chat is unavailable. |
| `DB_CONNECT_STRING` | Your MongoDB URI, including the database containing the problems |
| `JWT_KEY` | A private random signing secret for login |
| `REDIS_URL` | A complete Redis connection URL, including credentials and TLS if required |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASS`, `REDIS_TLS` | Use these instead if you have separate Redis settings. Remove any stale `REDIS_URL` from `Backend/.env` and your shell because it takes priority. |
| `PORT` | `3000` |
| `FRONTEND_URL` | `http://localhost:5173` without a trailing slash |
| `NODE_ENV` | `development` for local HTTP |

Vite already calls `http://localhost:3000` in development. For a different API port, set `VITE_API_URL` in `Frontend/.env.development.local`. Keep production builds free of local API URLs.

### 2. Start both servers

In the first terminal, run the backend. The inline override keeps local cookie behavior in development mode even if the file says production.

```sh
NODE_ENV=development npm run dev:backend
```

Wait for the MongoDB and Redis connection message. In a second terminal, check readiness and start Vite.

```sh
curl -fsS http://localhost:3000/health
npm run dev:frontend
```

Open [localhost:5173/problems](http://localhost:5173/problems). If the database is empty, follow [Create the first admin](README.md#4-create-the-first-admin), sign in at `/admin/signin` and publish a problem with a visible example and a working reference solution. Chat uses the problem ID in the workspace URL.

### 3. Verify the feature

1. Open a problem, choose a language and edit the starter code. For example, add a harmless comment such as `// checkBoundary42`.
2. In **AI chat**, ask “What is the problem asking me to compute, and what comment did I just add?” Check the response against the problem title, statement and comment.
3. Change the comment to `// checkBoundary43`. Ask “What changed in my editor?” The reply should refer to the new code. You can ask follow-ups without pasting the code.
4. Switch between **Problem statement** and **AI chat**. The chat should survive. **Clear**, changing the language, opening another problem or refreshing the page starts a new conversation. Changing languages also loads that language's starter code.
5. Use **Run code** to verify any suggested fix. The assistant cannot run, modify or submit your program. Try the same chat flow on a phone.

In the browser's Network panel, expect one `POST /problem/chat/<problem-id>` per send, with `question`, `language`, `code` and `history`. Success returns HTTP 200 with an `answer`. The Google key stays on the server. The health endpoint checks the app and data services. A successful chat request verifies Gemini access.

### 4. Run the automated checks

```sh
npm test
npm run build
```

The backend tests use fake Gemini, MongoDB and Redis responses and consume no AI quota. The build writes `Frontend/dist`. To test the single-server production build locally, stop the development servers and run the following after building.

```sh
NODE_ENV=production npm start
```

Open [localhost:3000/problems](http://localhost:3000/problems) and repeat the browser checks. Express serves the built UI and API from the same origin.

## Production on Render

**Before accepting untrusted submissions**, isolate the judge from the API, its files, network and credentials. Algora limits which variables compiler and program processes inherit, but the current judge still runs under the API's OS user. The shared Docker image alone does not sandbox individual submissions. Use a trusted test environment for the checks below until execution is isolated.

1. Run the tests and build above. Deploy the repository's root `Dockerfile` with the included `render.yaml`. Keep local environment files out of Git and the Docker build context.
2. For an **existing service**, open **Environment** in Render, add `GOOGLE_API_KEY` as a secret and save with a redeploy. Render only prompts for [Blueprint secrets marked `sync: false`](https://render.com/docs/blueprint-spec#prompting-for-secret-values) when a Blueprint is first created.
3. For a **new Blueprint**, supply `DB_CONNECT_STRING`, `REDIS_URL` and `GOOGLE_API_KEY` when prompted. The Blueprint generates `JWT_KEY` and sets `NODE_ENV=production`. Use production credentials and allow the service to reach MongoDB, Redis and `generativelanguage.googleapis.com` over HTTPS for Gemini.
4. Keep the frontend and API on the same HTTPS origin. Render's service URL is allowed automatically. If using a custom domain, set `FRONTEND_URL` to the exact HTTPS origin. Leave `VITE_API_URL` unset for the combined build.
5. Visit `https://<your-service>/health`, check that all services report connected, then repeat step 3 of the local setup on the hosted site. Verify the chat request goes to your hosted API and returns an answer. Check the project's [Gemini usage](https://aistudio.google.com/usage) after the test.

## Data, quotas and troubleshooting

The server calls `gemini-3.5-flash-lite` with the current draft, language, question, up to three previous exchanges, and public problem information including visible examples. Hidden tests, reference solutions, account details, custom inputs and judge results are excluded. Algora keeps chat in page memory, with a short-lived rate counter in Redis.

[Google lists free-tier text input and output](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) for this model. Check [your project's limits](https://aistudio.google.com/rate-limit) and billing tier before deployment. A billed project can incur charges. Google may use free-tier content to improve products. Keep credentials and private code out of the editor and chat.

| Symptom | Check |
| --- | --- |
| App waits for the backend | Verify MongoDB access, the exact Redis port, password and TLS setting. Check `/health` again. |
| HTTP 400 or 404 | Use a published problem, a supported language, a nonempty question of at most 2,000 characters and code up to 100 KB. |
| HTTP 429 | Algora allows five requests per IP per calendar minute. If the message mentions Gemini, check the project's remaining quota. Shared networks can share a limit. |
| HTTP 502 or 503 | Check the backend key, Gemini API access and provider status. A missing key gives a configuration message. Restart or redeploy after updating it. |
| HTTP 504 | Gemini did not respond within 30 seconds. Retry with a shorter question. |
| Production requests go to localhost | Remove any local `VITE_API_URL` from production build settings, rebuild and redeploy. |
