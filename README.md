# বর্ধমানের পুজো পরিক্রমা ২০২৬ — Bardhaman Durga Puja Parikrama 2026

> **"শহরের অলিগলি, আলোর মেলা, ঢাকের তালে মায়ের আগমনী।"**  
> A full-stack Bengali-first (with English toggle) digital festival guide, pandal discovery platform, smart road-route planner, GIS map, food & cafe directory, tourist sightseeing guide, 2026 Panjika calendar, and verification-backed admin CMS for **Bardhaman (Burdwan), Purba Bardhaman, West Bengal**.

---

## Live Deployment & Links

- **Live Website (Hosted on Render):** [https://eduvance-web.onrender.com](https://eduvance-web.onrender.com)
- **Local Web App (Next.js):** `http://localhost:3000`
- **Local API Server (FastAPI + Swagger Docs):** `http://127.0.0.1:8000` • `http://127.0.0.1:8000/docs`

---

## Core Features

| Module | Route | Highlights |
| :--- | :--- | :--- |
| **Editorial Homepage** | `/` | Warm Sharodotsav parchment & crimson-gold Alpana theme, live DB metrics, curated circuit modals, tourist place highlights, Sitabhog/Mihidana spotlight, quote carousel, and continuous Dhak soundscape. |
| **Top 30 Bardhaman Pandals** | `/pandals`, `/pandals/[slug]` | 30 distinct Bardhaman-town committees with OpenStreetMap Nominatim locality coordinates, road distances from Burdwan Railway Station (`BWN`), verification badges, and honest fallbacks for unverified 2026 themes/photos. |
| **Smart Route & Itinerary Builder** | `/routes` | Starts from Burdwan Railway Station (`23.2499, 87.8698`), presets (Top 5 / 10 / 15 / All 30 / Favourites), 5 travel modes (Walking, Toto, Two-Wheeler, Car, Public Transit), manual reordering, food break insertion, round-trip return, and printable/saveable plans via Google Directions API or OSRM. |
| **Full Bardhaman GIS Map** | `/map` | Defaults to the complete 30-pandal parikrama circuit (`36.44 km`) with red road polyline, toggleable layers for **24 Food/Cafe/Sweet spots (`🍽`)** and **9 Tourist Places (`🏛`)**, geolocation, and Google Maps JS + Leaflet OpenStreetMap fallback. |
| **Food, Cafes & Sweets** | `/food` | Verified Bardhaman sweet shops (GI-tagged **Sitabhog & Mihidana** since 1904 — Ganesh, Bhairab, Deshbandhu, Soudamini, Radhaballav), famous cafes (Gol Table, Cafellery, 7th Heaven, Just Baked, Dui Prithibi, Bakechapters), biryani, and street food with one-click `"Add Food Stop"` route integration. |
| **Bardhaman Tourist Places** | `/tourist-places` | Curzon Gate (Bijoy Toran), 108 Shiva Temples (Nababhat), Sarbamangala Temple (1702 CE), Bardhaman Rajbari, Krishnasayar Eco Park, Bardhaman Science Centre & Meghnad Saha Planetarium, Ramnabagan Wildlife Sanctuary, Sher Afghan Tomb, and Sadarghat Damodar Riverfront. |
| **2026 Puja Schedule** | `/schedule` | Verified Bisuddha Siddhanta Panjika 2026 (1433 BS) dates & tithi timings from Mahalaya (Oct 10) through Vijaya Dashami (Oct 21), including Sandhi Puja (`10:28 AM – 11:16 AM IST`). |
| **Gallery & Cultural Stories** | `/gallery`, `/stories` | CC-licensed Wikimedia Commons photography with attribution & lightbox, plus cited essays on Bardhaman's royal and barowari Puja heritage. |
| **Travel Guide & Search** | `/travel-guide`, Global Search | Burdwan Junction arrival/toto/walking guidance and instant Bengali + English autocomplete search across pandals, localities, themes, and food. |
| **Continuous Dhak Audio Player** | Floating (`শুনুন পুজোর সুর`) | Persistent loop playback across navigation with Wikimedia Commons CC-licensed Dhak/Shankha recordings and multi-layered Web Audio API Dhak+Kansor synthesis fallback. |
| **Admin Verification CMS** | `/admin` | Protected by PBKDF2-SHA256 + HMAC-signed sessions; full CRUD for pandals, restaurants, quotes, verification statuses (`verified`, `partially_verified`, `unverified`, `archived`), audit logs, and direct image uploads. |

---

## Architecture & Tech Stack

```
bardhaman-durga-puja-parikrama/
├── frontend/          # Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Leaflet
├── backend/           # FastAPI (Python 3.14), SQLAlchemy 2.x, Alembic Migrations (23 tables), Pydantic v2
├── data/              # Researched JSON datasets (pandals, restaurants, routes, schedules, tourist_places, stories, sources)
├── docs/              # API reference (docs/API.md) & Deployment guide (docs/DEPLOYMENT.md)
├── scripts/           # Local Windows launcher (scripts/start_local.ps1)
├── render.yaml        # Render Free Tier Blueprint (API + Web + PostgreSQL)
└── .env.example       # Environment variable template
```

---

## Local Development Setup

### 1. Backend (FastAPI + SQLite / PostgreSQL)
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
npm run dev
```
Open `http://localhost:3000`.

> **Quick Start (Windows):** Run `scripts\start_local.ps1` after setup to launch both `http://127.0.0.1:8000` and `http://localhost:3000`.

---

## Environment Configuration (`.env.example`)

- `DATABASE_URL` — Defaults locally to SQLite; automatically receives Render PostgreSQL connection string in production.
- `AUTH_SECRET`, `ADMIN_DEFAULT_USERNAME`, `ADMIN_DEFAULT_PASSWORD` — Admin authentication settings.
- `GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `GOOGLE_DIRECTIONS_API_KEY`, `GOOGLE_PLACES_API_KEY` — Optional Google Maps Platform keys. When omitted, the app transparently runs interactive OpenStreetMap + Leaflet GIS and OSRM road routing.

---

## Render Deployment (`render.yaml`)

1. Push this repository to GitHub (`main` branch).
2. In Render Dashboard, select **New → Blueprint** and connect the repository.
3. Render provisions `bardhaman-puja-db`, `bardhaman-puja-api`, and `bardhaman-puja-web` on the Free Tier with `NEXT_PUBLIC_API_URL` auto-wired.

---

## License & Attribution

- Source code licensed under the [MIT License](LICENSE).
- Geographic data & road routing powered by OpenStreetMap / Nominatim / OSRM and Google Maps Platform.
- Cultural media & audio sourced from Wikimedia Commons under Creative Commons (`CC BY` / `CC BY-SA`) licenses with full attribution.
