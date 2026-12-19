from fastapi.testclient import TestClient
from app.config import get_settings
from app.main import app


def test_health_and_stats():
    with TestClient(app) as client:
        r = client.get("/api/v1/health")
        assert r.status_code == 200
        body = r.json()
        assert body["status"] == "ok"
        assert body["pandals_count"] == 30

        stats = client.get("/api/v1/stats").json()
        assert stats["pandals_count"] == 30
        assert stats["routes_count"] == 5
        assert stats["restaurants_count"] >= 24
        assert stats["tourist_places_count"] >= 13
        assert stats["schedule_days_count"] == 6


def test_pandals_list_filters_and_detail():
    with TestClient(app) as client:
        all_p = client.get("/api/v1/pandals").json()
        assert len(all_p) == 30

        heritage = client.get("/api/v1/pandals?style=heritage").json()
        assert any(p["slug"] == "sarbamangala-mata-bari" for p in heritage)
        assert any(p["slug"] == "bardhaman-rajbari-pateshwari" for p in heritage)

        detail = client.get("/api/v1/pandals/sabuj-sangha-satabdibag").json()
        assert detail["theme_2026_bn"] is not None
        assert len(detail["nearby_pandals"]) > 0
        assert len(detail["nearby_restaurants"]) > 0

        # Pandal without verified 2026 theme must remain honest (null)
        unverified_theme = client.get("/api/v1/pandals/burir-bagan-sarbojanin").json()
        assert unverified_theme["theme_2026_bn"] is None


def test_search_and_schedule_and_food():
    with TestClient(app) as client:
        s = client.get("/api/v1/search?q=খোসবাগান").json()
        assert len(s["pandals"]) >= 1

        sched = client.get("/api/v1/schedule").json()
        assert sched["year"] == 2026
        assert len(sched["days"]) == 6

        food = client.get("/api/v1/restaurants?category=sweets").json()
        assert len(food) >= 4

        cafes = client.get("/api/v1/restaurants?category=cafe").json()
        assert len(cafes) >= 6

        places = client.get("/api/v1/tourist-places").json()
        assert len(places) >= 13
        assert any(p["slug"] == "curzon-gate-bijoy-toran" for p in places)
        assert any(p["slug"] == "kankaleshwari-kali-temple" for p in places)
        assert any(p["slug"] == "kamalakanta-kalibari-borhat" for p in places)

        nearby = client.get("/api/v1/nearby?lat=23.2414&lon=87.8655&pandal_limit=5&place_limit=4").json()
        assert len(nearby["nearby_pandals"]) == 5
        assert len(nearby["nearby_places"]) == 4
        assert nearby["nearby_places"][0]["slug"] == "curzon-gate-bijoy-toran"

        hist = client.get("/api/v1/history").json()
        assert len(hist["chapters"]) == 7
        assert len(hist["dynasty"]) == 7
        assert len(hist["did_you_know"]) == 6
        assert len(hist["az_index"]) == 26
        assert hist["az_index"][0]["letter"] == "A"
        assert hist["az_index"][-1]["letter"] == "Z"

        comp = client.post("/api/v1/companion", json={"query": "স্টেশনের কাছের প্যান্ডেল", "lang": "bn"}).json()
        assert "reply_bn" in comp and len(comp["suggestions"]) >= 3

        utsav = client.get("/api/v1/utsav").json()
        assert len(utsav["events"]) >= 17
        assert len(utsav["folk_culture"]) == 6
        utsav_detail = client.get("/api/v1/utsav/burdwan-utsav-parbirhata").json()
        assert utsav_detail["event"]["slug"] == "burdwan-utsav-parbirhata"

        people = client.get("/api/v1/people").json()
        assert people["featured_mla_development"]["slug"] == "moumita-biswas-misra"
        assert len(people["profiles"]) >= 45
        bhatar = client.get("/api/v1/people/soumen-karfa").json()
        assert bhatar["profile"]["name_en"] == "Soumen Karfa"

        sub_resp = client.post(
            "/api/v1/community-archive",
            json={
                "title": "Puraton Mela Memory",
                "story": "Memories of winter fair in Burdwan town.",
                "contributor_name": "Test Resident",
                "consent_copyright": True,
            },
        )
        assert sub_resp.status_code == 201
        assert sub_resp.json()["status"] == "queued_for_verification"

        eco = client.get("/api/v1/ecosystem").json()
        assert eco["brand"]["name"] == "BARDHAMAN ONE"
        assert len(eco["safety"]["helplines"]) >= 8
        assert len(eco["businesses"]) >= 6

        dest = client.get("/api/v1/tourist-places/curzon-gate-bijoy-toran").json()
        assert dest["place"]["slug"] == "curzon-gate-bijoy-toran"

        enq = client.post(
            "/api/v1/enquiries",
            json={
                "name": "Local Shop",
                "contact": "shop@example.com",
                "enquiry_type": "advertising",
                "message": "Interested in Featured Listing",
                "consent_privacy": True,
            },
        )
        assert enq.status_code == 201
        assert enq.json()["enquiry_id"].startswith("ENQ-")

        srch_all = client.get("/api/v1/search?q=curzon").json()
        assert len(srch_all["destinations"]) >= 1


def test_route_optimize_and_favourites_and_itinerary():
    with TestClient(app) as client:
        opt = client.post(
            "/api/v1/routes/optimize",
            json={
                "pandal_slugs": ["khosbagan-sarbojanin", "burir-bagan-sarbojanin", "sabuj-sangha-satabdibag"],
                "food_slugs": ["ganesh-mistanna-bhandar"],
                "travel_mode": "walking",
                "optimize_order": True,
                "round_trip": True,
            },
        )
        assert opt.status_code == 200
        data = opt.json()
        assert data["stops"][0]["slug"] == "burdwan-railway-station"
        assert data["stops"][-1]["slug"] == "burdwan-railway-station"
        assert len(data["stops"]) == 6

        # Custom GPS origin + separated tour places + pandals
        custom_opt = client.post(
            "/api/v1/routes/optimize",
            json={
                "pandal_slugs": ["khosbagan-sarbojanin"],
                "place_slugs": ["curzon-gate-bijoy-toran", "108-shiva-temples-nababhat"],
                "origin_lat": 23.2414,
                "origin_lon": 87.8655,
                "origin_name_bn": "কার্জন গেট GPS",
                "origin_name_en": "Curzon Gate GPS",
                "travel_mode": "toto",
                "optimize_order": True,
                "round_trip": False,
            },
        )
        assert custom_opt.status_code == 200
        cdata = custom_opt.json()
        assert cdata["stops"][0]["name_en"] == "Curzon Gate GPS"
        assert any(s["item_type"] == "place" for s in cdata["stops"])
        assert any(s["item_type"] == "pandal" for s in cdata["stops"])

        sess = "pytest-session-001"
        fav = client.post("/api/v1/favourites", json={"session_token": sess, "item_type": "pandal", "item_id": 1})
        assert fav.status_code == 200
        favs = client.get(f"/api/v1/favourites?session_token={sess}").json()
        assert 1 in favs["pandals"]
        client.delete(f"/api/v1/favourites?session_token={sess}&item_type=pandal&item_id=1")


def test_admin_auth_and_crud():
    settings = get_settings()
    with TestClient(app) as client:
        unauth = client.post("/api/v1/admin/quotes", json={"text_bn": "x", "text_en": "x"})
        assert unauth.status_code == 401
        assert (
            client.post(
                "/api/v1/admin/places",
                json={
                    "slug": "unauth-test",
                    "name_bn": "x",
                    "name_en": "x",
                    "category_bn": "x",
                    "category_en": "x",
                    "locality_bn": "x",
                    "locality_en": "x",
                    "latitude": 23.24,
                    "longitude": 87.86,
                    "description_bn": "x",
                    "description_en": "x",
                },
            ).status_code
            == 401
        )
        assert (
            client.post(
                "/api/v1/admin/change-credentials",
                json={"current_password": "x", "new_username": "x", "new_password": "x"},
            ).status_code
            == 401
        )

        login = client.post(
            "/api/v1/admin/login",
            json={"username": settings.admin_default_username, "password": settings.admin_default_password},
        )
        assert login.status_code == 200
        token = login.json()["token"]
        headers = {"Authorization": f"Bearer {token}"}

        q = client.post(
            "/api/v1/admin/quotes",
            headers=headers,
            json={"text_bn": "টেস্ট শারদ পঙক্তি", "text_en": "Test quote"},
        )
        assert q.status_code == 201
        qid = q.json()["id"]
        d = client.delete(f"/api/v1/admin/quotes/{qid}", headers=headers)
        assert d.status_code == 200

        # Verify pandal image upload endpoint
        sarba = client.get("/api/v1/pandals/sarbamangala-mata-bari").json()
        assert sarba["primary_image"]["verified"] is True
        assert "Sarbamangala" in sarba["primary_image"]["image_url"]

        up = client.post(
            "/api/v1/admin/pandals/1/upload-image",
            headers=headers,
            files={"file": ("test_pandal.png", b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR", "image/png")},
        )
        assert up.status_code == 200
        assert up.json()["verified"] is True
        # Reset pandal #1 primary image back to unverified null placeholder after test
        client.patch(
            "/api/v1/admin/pandals/1",
            headers=headers,
            json={"image_url": "", "image_verified": False},
        )

        # Clean up any leftover unauth-test entry if previously created during cookie test
        client.delete("/api/v1/admin/places/unauth-test", headers=headers)

        # Tour Place CRUD via Admin API
        p_create = client.post(
            "/api/v1/admin/places",
            headers=headers,
            json={
                "slug": "pytest-demo-temple",
                "place_group": "temple_thakurbari",
                "name_bn": "টেস্ট মন্দির",
                "name_en": "Test Temple",
                "category_bn": "মন্দির",
                "category_en": "Temple",
                "locality_bn": "বর্ধমান",
                "locality_en": "Bardhaman",
                "latitude": 23.241,
                "longitude": 87.861,
                "description_bn": "টেস্ট বিবরণ",
                "description_en": "Test description",
            },
        )
        assert p_create.status_code == 201
        p_patch = client.patch(
            "/api/v1/admin/places/pytest-demo-temple",
            headers=headers,
            json={"name_bn": "আপডেটেড টেস্ট মন্দির"},
        )
        assert p_patch.status_code == 200
        assert p_patch.json()["name_bn"] == "আপডেটেড টেস্ট মন্দির"
        assert client.delete("/api/v1/admin/places/pytest-demo-temple", headers=headers).status_code == 200

        # Owner credential change + revert cleanly
        ch = client.post(
            "/api/v1/admin/change-credentials",
            headers=headers,
            json={
                "current_password": settings.admin_default_password,
                "new_username": "owner_test",
                "new_password": "NewStrongPass@2026",
            },
        )
        assert ch.status_code == 200
        new_tok = ch.json()["token"]
        assert (
            client.post(
                "/api/v1/admin/login",
                json={"username": settings.admin_default_username, "password": settings.admin_default_password},
            ).status_code
            == 401
        )
        assert (
            client.post(
                "/api/v1/admin/login",
                json={"username": "owner_test", "password": "NewStrongPass@2026"},
            ).status_code
            == 200
        )
        # Revert back cleanly
        revert = client.post(
            "/api/v1/admin/change-credentials",
            headers={"Authorization": f"Bearer {new_tok}"},
            json={
                "current_password": "NewStrongPass@2026",
                "new_username": settings.admin_default_username,
                "new_password": settings.admin_default_password,
            },
        )
        assert revert.status_code == 200
