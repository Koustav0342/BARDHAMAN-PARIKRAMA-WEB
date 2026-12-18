# API Reference — Bardhaman Durga Puja Parikrama 2026

Base URL: `/api/v1`

## Public Endpoints
- `GET /api/v1/health` — Database & integration configuration status
- `GET /api/v1/stats` — Live counts of pandals, circuits, restaurants, gallery items, and schedule days
- `GET /api/v1/pandals?style=&locality=&q=&near_station=` — List curated 30 pandals with filters
- `GET /api/v1/pandals/{slug}` — Pandal detail, 2026 theme, source reference, nearby pandals & nearby restaurants
- `GET /api/v1/routes` — Curated circuits with ordered stops and road polylines
- `POST /api/v1/routes/optimize` — Optimize stop order and compute road/walking distances from Burdwan Station
- `POST /api/v1/itineraries/build` — Build & optionally save custom itinerary with food stops
- `GET /api/v1/itineraries?session_token=` — Retrieve saved itineraries
- `GET /api/v1/food-categories` — List food categories
- `GET /api/v1/restaurants?category=&kind=&q=` — List restaurants, cafes, sweet shops & street food
- `GET /api/v1/schedule` — 2026 Puja calendar & ritual timeline
- `GET /api/v1/gallery?category=` — CC-licensed gallery photographs with attribution
- `GET /api/v1/quotes` — Bengali festival quotes
- `GET /api/v1/audio` — Licensed audio assets & acoustic fallback metadata
- `GET /api/v1/stories` — Researched cultural essays with sources
- `GET /api/v1/search?q=` — Cross-entity Bengali & English search
- `GET/POST/DELETE /api/v1/favourites` — Guest-session persistent favourites
- `GET /api/v1/places/search?query=` — Server-side Google Places proxy

## Admin Endpoints (Bearer Token or HTTPOnly Cookie)
- `POST /api/v1/admin/login`
- `POST /api/v1/admin/logout`
- `GET /api/v1/admin/me`
- `POST /api/v1/admin/pandals`
- `PATCH /api/v1/admin/pandals/{id}`
- `DELETE /api/v1/admin/pandals/{id}`
- `POST /api/v1/admin/restaurants`
- `DELETE /api/v1/admin/restaurants/{id}`
- `POST /api/v1/admin/quotes`
- `DELETE /api/v1/admin/quotes/{id}`
- `GET /api/v1/admin/verification-logs`
