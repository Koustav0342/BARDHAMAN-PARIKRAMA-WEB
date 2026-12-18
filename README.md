# বর্ধমানের পুজো পরিক্রমা ২০২৬ (Bardhaman Durga Puja Parikrama 2026)

A full-stack Bengali-first (with English language toggle) digital festival guide, pandal discovery platform, smart road-route planner, GIS map, culinary directory, 2026 Panjika calendar, and verification-backed admin system for **Bardhaman (Burdwan), Purba Bardhaman, West Bengal**.

---

## Key Features

- **Top 30 Curated Bardhaman Pandals (`/pandals`, `/pandals/[slug]`):** Real Bardhaman-town committees with locality coordinates grounded in OpenStreetMap Nominatim, explicit verification status (`verified`, `partially_verified`, `unverified`, `archived`), honest `২০২৬ সালের থিমের তথ্য পাওয়া যায়নি।` / `ছবি এখনও যাচাই করা হয়নি।` fallbacks when 2026 media/themes are unverified, and road distances from Burdwan Railway Station (BWN).
- **Smart Route Planner & Itinerary Builder (`/routes`):** Starts from Burdwan Railway Station (`23.2499, 87.8698`), supports Presets (Top 5, Top 10, Top 15, All 30, Favourites, Custom), 5 travel modes (Walking, Toto/E-rickshaw, Two-wheeler, Car, Public Transit), manual stop reordering, food break insertion, round-trip return to station, Google Directions API + OpenStreetMap OSRM road routing, and printable/saveable itineraries.
- **Interactive GIS Map (`/map`):** Supports Google Maps JavaScript API (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`) with automatic transparent fallback to interactive Leaflet + OpenStreetMap GIS when no key is configured, custom numbered markers, circuit overlays, search, geolocation, and full-screen/mobile toggle.
- **Food, Cafes & Sweets (`/food`):** Verified Bardhaman eateries, biryani hubs, cafes, street food, and GI-tagged **Sitabhog & Mihidana** (`বর্ধমানের স্বাদ`), with `"Add Food Stop"` integration into the route planner.
- **2026 Durga Puja Calendar (`/schedule`):** Verified Bisuddha Siddhanta Panjika 2026 (1433 BS) dates and tithi timings (Mahalaya Oct 10 through Vijaya Dashami Oct 21, including Maha Ashtami Sandhi Puja `10:28 AM – 11:16 AM IST`).
- **Festival Soundscape (`শুনুন পুজোর সুর`):** Default-muted, user-initiated player with CC-licensed Wikimedia Commons Dhak & Shankha recordings plus Web Audio API acoustic synthesis fallback.
- **Photo Gallery (`/gallery`) & Stories (`/stories`):** Creative Commons licensed photography with attribution & lightbox, plus researched Bengali cultural essays (Rajbari Pateshwari Devi, 1702 Sarbamangala Temple, 1904 Sitabhog-Mihidana).
- **Admin Dashboard (`/admin`):** Protected by HMAC-signed session tokens and PBKDF2-SHA256 password hashing for managing pandals, themes, photographs, verification status, restaurants, quotes, and audit logs.

---

## Architecture & Tech Stack

- **Frontend:** Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Leaflet
- **Backend:** FastAPI (Python 3.14), SQLAlchemy 2.x, Alembic Migrations, Pydantic v2, HTTPX
- **Database:** 23 normalized tables — SQLite locally by default, PostgreSQL (`psycopg`) on Render in production

---

## Local Development Setup

### 1. Backend (FastAPI + SQLite/PostgreSQL)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
python -m app.database.seed
uvicorn app.main:app --reload --port 8000
```

Run backend tests:
```bash
pytest -v
```

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
# Create frontend/.env.local from .env.example if customizing API URL or Google Maps key:
# NEXT_PUBLIC_API_URL=http://localhost:8000
# NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
npm run dev
```

Open `http://localhost:3000`.

---

## API Keys & Optional Configuration

Copy `.env.example` to `.env`:

- `GOOGLE_MAPS_API_KEY` / `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: Enables Google Maps JavaScript API in `/map` and `/pandals/[slug]`. Without it, interactive OpenStreetMap/Leaflet GIS operates transparently with a configuration notice.
- `GOOGLE_DIRECTIONS_API_KEY`: Enables Google Directions road/transit optimization in `/api/v1/routes/optimize`. Without it, OpenStreetMap OSRM computes real road/walking geometry and distances.
- `GOOGLE_PLACES_API_KEY`: Enables server-side `/api/v1/places/search`.
- `AUTH_SECRET`, `ADMIN_DEFAULT_USERNAME`, `ADMIN_DEFAULT_PASSWORD`: Configure before deploying `/admin`.

---

## Render Deployment

`render.yaml` at repository root defines the Render Blueprint (`bardhaman-puja-api`, `bardhaman-puja-web`, and PostgreSQL `bardhaman-puja-db`). Connect the repository in Render Blueprints, set secret env vars (`ADMIN_DEFAULT_PASSWORD`, optional Google API keys), and deploy.
