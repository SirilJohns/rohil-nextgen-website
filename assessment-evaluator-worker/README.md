# Rohil NextGen – Assessment Evaluator Cloudflare Worker

Secure serverless evaluation API (`POST /evaluate`) for the Rohil NextGen Student Assessment Portal. Designed to run on the **Cloudflare Workers Free Plan** alongside **Firebase Spark** (no Firebase Blaze upgrade required).

---

## Architecture Overview

1. Student submits an assessment in `assessment.html` (`score: null`, `status: "submitted"`).
2. Frontend sends `POST <WORKER_URL>/evaluate` with:
   - Header: `Authorization: Bearer <Firebase_ID_Token>`
   - Body: `{ "attemptId": "<existing-attempt-id>" }`
3. Worker (`src/index.js`) enforces:
   - Explicit CORS allowlist (`ALLOWED_ORIGINS`, never `*` wildcard)
   - Firebase ID Token RS256 signature + `kid` against Google's official Secure Token JWKS (`Cache-Control` cached)
   - Token claims: `aud`, `iss`, `exp`, `iat`, `auth_time`, and non-empty `sub`
   - Authorization inside the Worker: `attempt.studentUid === token.uid` **or** administrator custom claim (`token.admin === true`)
4. Worker opens a Cloud Firestore REST transaction (`beginTransaction` -> `batchGet` -> `commit` / `rollback`):
   - Idempotency check (`status === "evaluated"`, numeric `score`, or `evaluatedAt` present)
   - Fetches `questions/{questionId}` and `questionKeys/{questionId}` in one `batchGet`
   - Validates `courseId`, `level`, option bounds (`0..3`), and server-side `marks`
   - Atomically commits evaluation fields + `evaluatedAt` via server `REQUEST_TIME`
5. Student receives the result automatically via the existing Firestore `onSnapshot` listener, and Admin Assessment History (`students.html`) displays the updated score and supports retrying pending attempts (**Retry Evaluation**).

---

## Cloudflare Workers Free Plan Compatibility & CPU Measurement

Current documented Cloudflare Workers Free plan limits:
- **CPU time:** `10 ms` per invocation (network `fetch()` waits do not count toward CPU time; only synchronous JavaScript execution and WebCrypto calls count)
- **Subrequests:** `50` subrequests per request
  - Warm isolate uses **4 Firestore subrequests** (`beginTransaction` + attempt `batchGet` + questions/keys `batchGet` + `commit`/`rollback`)
  - Cold isolate adds at most **2 subrequests** (JWKS fetch cached per HTTP `Cache-Control` + Google OAuth2 access token cached ~55 minutes)
- **Daily requests:** `100,000 requests/day`
- **Memory limit:** `128 MB` isolate (in-memory caches and rate-limiter map are bounded)

> **CPU Note:** Local Node tests run against mocked fetch responses and do **not** measure actual Cloudflare Workers isolate CPU time. After deployment, inspect actual CPU usage on real Firebase/Firestore calls before opening to all students:
> - **Cloudflare Dashboard:** `Workers & Pages` -> `rohil-nextgen-assessment-evaluator` -> **Metrics** -> inspect **CPU Time (Median / p99 / p99.9)**, **Subrequests**, and **Errors**.
> - **Live Log Stream:** Run `npx wrangler tail` while executing a real test evaluation to watch invocation outcomes in real time.

---

## Rate Limiting Behavior & Stronger Protection

The Worker includes a bounded in-isolate per-UID sliding-window limiter (`RATE_MAX_REQUESTS = 30` per `60s` window in `src/index.js`).
- **Limitation:** Because Cloudflare Workers runs across distributed isolates that may spin up or recycle independently, this in-memory limiter is **best-effort only** and is **not globally consistent** across Cloudflare PoPs.
- **Recommended Upgrade for Strict Global Rate Limiting:**
  1. Route the Worker through a custom domain in Cloudflare DNS (e.g. `api.rohilnextgen.com`) and enable **Cloudflare WAF Rate Limiting Rules** at the edge (e.g., throttle bursts per IP to `/evaluate`), and/or
  2. Bind a **Cloudflare Workers Rate Limiting API** namespace or **Durable Object** counter if strict per-UID global enforcement is required.

---

## Manual Setup & Safe Deployment Order

> **Security Rule:** Never store service-account credentials or private keys in `src/`, `wrangler.toml`, GitHub, HTML, or browser JS. Never grant `Owner`, `Editor`, or `Firebase Admin` roles to the service account.

### Step 1: Create Cloudflare Account & Install Wrangler

1. Sign up at [dash.cloudflare.com](https://dash.cloudflare.com) (Free plan is sufficient).
2. Install Wrangler dev dependencies inside `assessment-evaluator-worker/`:
   ```bash
   cd assessment-evaluator-worker
   npm install
   ```
3. Authenticate Wrangler:
   ```bash
   npx wrangler login
   ```

### Step 2: Create Dedicated Google Cloud Service Account (Minimum IAM Permissions)

1. Open Google Cloud Console for project **`rohil-nextgen-assessment`** -> **IAM & Admin -> Roles -> Create Role**.
2. Create a dedicated custom role (e.g., `Assessment Evaluator Firestore Minimal`) with **only these 4 permissions**:
   - `datastore.databases.get` — **Required** by Firestore REST `beginTransaction` and `rollback` endpoints, which operate on the `(default)` database resource (`projects/rohil-nextgen-assessment/databases/(default)`). Without `datastore.databases.get`, `beginTransaction` / `rollback` fail with HTTP `403`.
   - `datastore.entities.get` — Allows `batchGet` reads on `assessmentAttempts`, `questions`, `questionKeys`, `codingQuestions`, `codingQuestionKeys`, and `codingSubmissions`.
   - `datastore.entities.create` — Allows creating `codingSubmissions/{attemptId}_{codingQuestionId}` documents atomically.
   - `datastore.entities.update` — Allows `commit` updates on `assessmentAttempts` and finalized `codingSubmissions`.
   *(Denies deleting any Firestore documents. Do **NOT** grant `Owner`, `Editor`, or admin roles.)*
3. Under **IAM & Admin -> Service Accounts**, create `assessment-evaluator-worker` and assign only that custom role.
4. Generate a **JSON key** cleanly outside the repository directory (e.g. `~/secrets/rohil-evaluator-sa.json`). Delete the temporary key file once uploaded to Cloudflare secrets in Step 6.

### Step 3: Verify `ALLOWED_ORIGINS` in `wrangler.toml`

Verify `ALLOWED_ORIGINS` contains exact production and local test origins (no `*` wildcard):
- Production: `https://rohilnextgen.com`, `https://www.rohilnextgen.com`, `https://rohil-nextgen-assessment.web.app`, `https://rohil-nextgen-assessment.firebaseapp.com`
- Local testing: `http://127.0.0.1:4173`, `http://localhost:4173`, `http://127.0.0.1:5500`, `http://localhost:5500`

### Step 4: Test Locally

Run automated unit and security tests (uses ephemeral RSA test keys and mocked Firestore REST):
```bash
npm test
```

To test interactively with `npx wrangler dev`, create an untracked `.dev.vars` file inside `assessment-evaluator-worker/` containing:
```ini
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
```
Start local dev server:
```bash
npx wrangler dev
```

### Step 5: Create Initial Worker Deployment

Deploy the Worker first so Cloudflare registers the Worker script before attaching encrypted secrets:
```bash
npx wrangler deploy
```
Note the deployed Worker URL printed by Wrangler (for example: `https://<worker-name>.<your-subdomain>.workers.dev`).

### Step 6: Configure Encrypted Secrets & Verify

Upload both the Google Service Account JSON and your OnlineCompiler.io Free Plan API key as encrypted Cloudflare secrets (never in source code):
```bash
npx wrangler secret put FIREBASE_SERVICE_ACCOUNT_JSON
npx wrangler secret put ONLINECOMPILER_API_KEY
```
Confirm the secret bindings exist:
```bash
npx wrangler secret list
```
Delete any temporary local `.dev.vars` or downloaded key file once safely stored.

### OnlineCompiler.io Free Plan & Privacy Governance

- **Free Plan Limits Enforced by Worker (`src/onlinecompiler-client.js`):** `100,000` executions/month, `4` concurrent runs, `60` submissions/minute, maximum `32` tests per `/api/run-tests/` request, maximum `100 KB` source code. Never auto-upgrades to paid plans.
- **Privacy & Retention Policy (`onlinecompiler.io`):** Code, inputs/outputs, and Worker egress IP are stored in OnlineCompiler.io account history in the EU for **365 days** (generated files for **60 days**). Because only the Cloudflare Worker calls `https://api.onlinecompiler.io`, **student names, emails, personal IPs, and Firebase UIDs are never sent to OnlineCompiler.io**. Ensure students do not include personal information in code submissions, and review OnlineCompiler.io's terms (Docker/gVisor no-network sandbox; no SOC 2 / ISO 27001 certification) before enabling live student coding assessments.

### Step 7: Configure the Worker URL in Both Frontend Pages

Update `<meta name="rn-evaluator-endpoint">` in **both** HTML files with your actual deployed URL + `/evaluate`:
1. [assessment.html](../rohil_nextgen_academy/assessment.html):
   ```html
   <meta name="rn-evaluator-endpoint" content="https://<your-deployed-worker>/evaluate" />
   ```
2. [students.html](../rohil_nextgen_academy/students.html):
   ```html
   <meta name="rn-evaluator-endpoint" content="https://<your-deployed-worker>/evaluate" />
   ```
*(Keep both empty until Step 5 completes so no fake URLs exist in source code.)*

### Step 8: Post-Deployment Live Verification Checklist

1. **Telemetry & CPU Check:** Start `npx wrangler tail` and confirm initial live invocations complete without errors and actual CPU time stays safely within the 10 ms Free Plan budget in Cloudflare Workers Metrics.
2. **Test Student Flow (`assessment.html`):**
   - Sign in as a test student, start a short/test assessment, answer some questions, leave at least one unanswered, and submit.
   - Verify `"Your assessment has been submitted. Evaluating your answers..."` appears briefly, then transitions automatically via `onSnapshot` (no manual refresh) to **Assessment Completed** with accurate Score, Maximum Marks, Percentage, Correct, Incorrect, Unanswered, and Time Taken.
   - Verify Browser DevTools Network responses never contain `questionKeys` or `correctIndex`.
   - Verify duplicate `/evaluate` call returns `alreadyEvaluated: true` without changing the score.
3. **Existing Pending Attempt Retry (`students.html` — Salamon):**
   - Sign in to `students.html` as an administrator with `admin: true` custom claim.
   - Confirm all `questionKeys` exist for the questions referenced in **Salamon's** existing pending Basic Java Full Stack attempt.
   - Open **Assessment History** (or Salamon's Student Profile modal) and click **Retry Evaluation**.
   - Verify status transitions `Pending Evaluation` -> `Evaluating` -> `Evaluated`, actual score & percentage appear, total attempt count does not duplicate, and KPI counts update automatically.
