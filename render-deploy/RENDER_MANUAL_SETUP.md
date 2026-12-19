# Render Hosting Setup Guide (Separate Services & Blueprint)

Choose **Option A (Recommended: Single Blueprint)** or **Option B (Two Separate Render Web Services)**.

---

## Option A — Single Render Blueprint (`render.yaml`)
1. Push your GitHub repo containing `render.yaml` at the root.
2. Open Render Dashboard → **New +** → **Blueprint** → select your repository.
3. Render prompts for **`ADMIN_DEFAULT_PASSWORD`** — type your private owner password for `/admin`.
4. Click **Apply**. Render deploys PostgreSQL + FastAPI Backend + Next.js Frontend automatically.

---

## Option B — Host Backend & Frontend Separately on Render

### 1. Deploy Backend (`bardhaman-puja-api`)
- First create a **PostgreSQL** database on Render (Free plan) and copy its **Internal Database URL**.
- Go to **New + → Web Service** and connect your GitHub repo with:
  - **Name:** `bardhaman-puja-api`
  - **Language / Runtime:** `Python 3`
  - **Root Directory:** `backend`
  - **Build Command:** `pip install -r requirements.txt`
  - **Start Command:** `bash render_start.sh`
  - **Health Check Path:** `/api/v1/health`
- **Environment Variables:**
  - `DATABASE_URL` = *(paste Render PostgreSQL Internal URL)*
  - `AUTH_SECRET` = *(generate any 32+ random characters)*
  - `ADMIN_DEFAULT_USERNAME` = `admin` *(or your username)*
  - `ADMIN_DEFAULT_PASSWORD` = *(your strong secret password)*
  - `CORS_ORIGINS` = `*` *(or your frontend Render URL once deployed)*
  - `ENVIRONMENT` = `production`
  - *(Optional)* `GOOGLE_MAPS_API_KEY`, `GOOGLE_DIRECTIONS_API_KEY`

Copy the live backend URL (e.g. `https://bardhaman-puja-api.onrender.com`).

---

### 2. Deploy Frontend (`bardhaman-puja-web`)
- Go to **New + → Web Service** and connect the same GitHub repo with:
  - **Name:** `bardhaman-puja-web`
  - **Language / Runtime:** `Node`
  - **Root Directory:** `frontend`
  - **Build Command:** `npm ci && npm run build`
  - **Start Command:** `npm run start`
  - **Health Check Path:** `/`
- **Environment Variables:**
  - `NEXT_PUBLIC_API_URL` = `https://bardhaman-puja-api.onrender.com` *(your exact Backend URL, no trailing slash)*
  - `NODE_ENV` = `production`
  - *(Optional)* `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` = *(your Google Maps JS API key)*

---

## After Deploy Checklist
1. Open `<your-frontend-url>/admin` and log in with `ADMIN_DEFAULT_USERNAME` & `ADMIN_DEFAULT_PASSWORD`.
2. Open the **Account Security** tab in `/admin` anytime to rotate your username & password.
3. Verify `/api/v1/health` returns `{"status":"ok","pandals_count":30}`.
