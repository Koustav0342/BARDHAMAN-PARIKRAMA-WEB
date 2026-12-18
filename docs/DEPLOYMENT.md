# Deployment Guide (Render + GitHub)

## 1. GitHub Repository Setup
```bash
cd bardhaman-durga-puja-parikrama
git init
git add .
git commit -m "feat: Bardhaman Durga Puja Parikrama 2026 full-stack platform"
```
Push to your GitHub repository.

## 2. Render Blueprint Deployment (`render.yaml`)
1. Sign in to [Render](https://render.com) and choose **New → Blueprint**.
2. Select your GitHub repository containing `render.yaml`.
3. Render automatically provisions:
   - `bardhaman-puja-db` (PostgreSQL)
   - `bardhaman-puja-api` (FastAPI Python web service; runs `alembic upgrade head && python -m app.database.seed` on build)
   - `bardhaman-puja-web` (Next.js web service)
4. Set secret environment variables in Render Dashboard:
   - `ADMIN_DEFAULT_PASSWORD` (required strong password)
   - `GOOGLE_MAPS_API_KEY`, `GOOGLE_DIRECTIONS_API_KEY`, `GOOGLE_PLACES_API_KEY` (optional; OSRM & Leaflet GIS operate automatically if omitted)
   - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (optional, restrict by HTTP referrer domain)
   - Update `CORS_ORIGINS` on `bardhaman-puja-api` and `NEXT_PUBLIC_API_URL` on `bardhaman-puja-web` to match your assigned Render `.onrender.com` URLs.
