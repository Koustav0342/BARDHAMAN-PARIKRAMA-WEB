<div align="center">

# বর্ধমানের পুজো পরিক্রমা ২০২৬
### *Bardhaman Durga Puja Parikrama 2026*

> **"শহরের অলিগলি, আলোর মেলা, ঢাকের তালে মায়ের আগমনী।"**

[![Live Website](https://img.shields.io/badge/Live_Website-Vercel-C8102E?style=for-the-badge&logo=vercel&logoColor=white)](https://bardhaman-parikrama-web.vercel.app/)
[![GitHub Repo](https://img.shields.io/badge/GitHub-BARDHAMAN--PARIKRAMA--WEB-781525?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Koustav0342/BARDHAMAN-PARIKRAMA-WEB)
[![Next.js 15](https://img.shields.io/badge/Frontend-Next.js_15_%7C_React_19-420A15?style=for-the-badge)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI_%7C_SQLAlchemy-D7A441?style=for-the-badge)](https://fastapi.tiangolo.com/)

বাংলা ভাষাভিত্তিক (ইংরেজি টগলসহ) একটি আধুনিক, সম্পূর্ণ ফুল-স্ট্যাক **শারদোৎসব ডিজিটাল ম্যাগাজিন, প্যান্ডেল ডিরেক্টরি, স্মার্ট GPS শর্ট-রুট প্ল্যানার, মন্দির-ভ্রমণ গাইড ও প্রাইভেট অ্যাডমিন সি.এম.এস.** — পূর্ব বর্ধমান শহরের দুর্গাপুজো ও ঐতিহ্য ভ্রমণের পূর্ণাঙ্গ ডিজিটাল সঙ্গী।

</div>

---

## লাইভ ওয়েবসাইট ও প্রোজেক্ট লিংক

| প্ল্যাটফর্ম | লিংক | বিবরণ |
| :--- | :--- | :--- |
| **লাইভ ওয়েবসাইট (Vercel)** | **[https://bardhaman-parikrama-web.vercel.app/](https://bardhaman-parikrama-web.vercel.app/)** | প্রোডাকশন ফ্রন্টএন্ড (গ্লোবাল CDN) |
| **GitHub রিপোজিটরি** | **[https://github.com/Koustav0342/BARDHAMAN-PARIKRAMA-WEB](https://github.com/Koustav0342/BARDHAMAN-PARIKRAMA-WEB)** | সম্পূর্ণ সোর্স কোড ও ব্লুপ্রিন্ট |
| **লোকাল ফ্রন্টএন্ড** | `http://localhost:3000` | Next.js ডেভ/প্রোডাকশন সার্ভার |
| **লোকাল ব্যাকএন্ড ও API ডকস** | `http://127.0.0.1:8000` • `http://127.0.0.1:8000/docs` | FastAPI + Swagger UI |

---

## মূল বৈশিষ্ট্যসমূহ (Core Features)

| মডিউল | রুট | বিশেষত্ব |
| :--- | :--- | :--- |
| **কালেক্টর-এডিশন হোমপেজ** | `/` | রয়্যাল বারগান্ডি ও স্বর্ণালপনা থিম, লাইভ **১৪৩৩ বঙ্গাব্দের বাংলা ক্যালেন্ডার**, **মহাষষ্ঠী কাউন্টডাউন**, সাজানো পরিক্রমা সার্কিট, ১৬টি শারদ পঙক্তি ক্যারোসেল ও নিরবচ্ছিন্ন ঢাক-আগমনী অডিও। |
| **সেরা ৩০টি দুর্গাপুজো ও ভিজিট ট্র্যাকার** | `/pandals`, `/pandals/[slug]` | বর্ধমান শহরের ৩০টি পুজো কমিটির যাচাইকৃত ঠিকানা, বর্ধমান স্টেশন থেকে সড়ক দূরত্ব, ২০২৬ থিম-যাচাই অবস্থা এবং **"দেখা হয়েছে ✓"** প্রগ্রেস ট্র্যাকার। |
| **স্মার্ট GPS ও ম্যাপ শর্ট-রুট স্টুডিও** | `/routes` | বর্তমান **GPS লোকেশন**, **ম্যাপে ক্লিক**, বা স্টেশন/কার্জন গেট/খোসবাগান থেকে শুরু করে **পুজো প্যান্ডেল** ও **মন্দির-ভ্রমণ স্থান আলাদাভাবে** বাছাই করে সবচেয়ে কম সময়ের রুট ও Google Maps নেভিগেশন। |
| **সম্পূর্ণ বর্ধমান লাইভ GIS ম্যাপ** | `/map` | ৩০টি প্যান্ডেল, ২৪টি খাবার/ক্যাফে (`🍽`) এবং ১৩টি মন্দির ও দর্শনীয় স্থান (`🏛`) একই মানচিত্রে — OpenStreetMap + OSRM সড়ক নেটওয়ার্ক এবং Google Maps JS API সাপোর্টসহ। |
| **মন্দির, ঠাকুরবাড়ি ও ভ্রমণের স্থান** | `/tourist-places` | আলাদা ট্যাবে **৭টি ঐতিহাসিক মন্দির ও ঠাকুরবাড়ি** (সর্বমঙ্গলা, ১০৮ শিব মন্দির, রাজবাড়ি, কঙ্কালেশ্বরী, কমলাকান্ত কালীবাড়ি, বর্ধমানেশ্বর, রাধাবল্লভ) ও **৬টি দর্শনীয় স্থান** (কার্জন গেট, কৃষ্ণসায়র, রমনা বাগান, সায়েন্স সেন্টার, সদরঘাট, শের আফগান সমাধি)। |
| **ভোজন, ক্যাফে ও সীতাভোগ-মিহিদানা** | `/food` | ১৯০৪ সালের জি.আই. ট্যাগপ্রাপ্ত সীতাভোগ-মিহিদানার ঐতিহাসিক মিষ্টির দোকান (গণেশ, ভৈরব, দেশবন্ধু, সৌদামিনী), জনপ্রিয় ক্যাফে, বিরিয়ানি ও স্ট্রিট ফুড — এক ক্লিকে রুটে যোগ করার সুবিধা। |
| **পুজোর সময়সূচি ও পঞ্জিকা ২০২৬** | `/schedule` | বিশুদ্ধ সিদ্ধান্ত পঞ্জিকা অনুযায়ী ১৪৩৩ বঙ্গাব্দের মহালয়া (১০ অক্টোবর) থেকে বিজয়া দশমী (২১ অক্টোবর ২০২৬)-এর তিথি, সন্ধিপুজো ও আরতির সময়সূচি। |
| **ডিজিটাল শুভেচ্ছা কার্ড স্টুডিও** | `/greeting-card` | নিজের ও প্রাপকের নাম এবং ১৬টি বাংলা পঙক্তি দিয়ে কাস্টম **PNG শারদীয়া শুভেচ্ছা কার্ড** তৈরি ও ডাউনলোডের সুবিধা। |
| **পুজোর গ্যালারি ও বর্ধমানের গল্প** | `/gallery`, `/stories` | ক্রিয়েটিভ কমন্স (Wikimedia Commons) ছবি ও বর্ধমানের রাজবাড়ি-বারোয়ারি পুজোর প্রামাণ্য ইতিহাস। |
| **স্টেশন গাইড ও হেল্পলাইন** | `/travel-guide` | বর্ধমান জংশন (BWN) থেকে যাতায়াত নির্দেশিকা, সরকারি জরুরি হেল্পলাইন (`112`, `100`, `108`, `139`) ও সেভযোগ্য প্যাকিং চেকলিস্ট। |
| **প্রাইভেট ওনার সি.এম.এস. স্টুডিও** | `/admin` | PBKDF2-SHA256 + HMAC সেশন সুরক্ষিত অ্যাডমিন প্যানেল — ইউজারনেম ও পাসওয়ার্ড দিয়ে লগইন করে প্যান্ডেল, থিম, ছবি আপলোড, মন্দির, ক্যাফে, গ্যালারি, পঙক্তি ও নিজের পাসওয়ার্ড আপডেট। |

---

## প্রোজেক্ট কাঠামো (Architecture)

```text
bardhaman-durga-puja-parikrama/
├── frontend/                   # Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Leaflet
│   ├── app/api/[...path]/      # Render/Vercel প্রোডাকশনের জন্য রানটাইম ব্যাকএন্ড প্রক্সি
│   └── public/images/places/   # যাচাইকৃত Wikimedia Commons স্থানীয় ছবি
├── backend/                    # FastAPI (Python 3.12+), SQLAlchemy 2.x (২৩টি টেবিল), Alembic, Pytest
│   ├── render_start.sh         # অটো মাইগ্রেশন, সিড ও Uvicorn স্টার্ট স্ক্রিপ্ট
│   └── tests/                  # API ও অথেনটিকেশন অটোমেটেড টেস্ট স্যুট
├── data/                       # প্যান্ডেল, রেস্তোরাঁ, রুট সার্কিট, সময়সূচি, মন্দির ও গল্পের JSON ডেটা
├── render-deploy/              # Render-এর জন্য আলাদা Backend / Frontend ব্লুপ্রিন্ট ও ম্যানুয়াল গাইড
├── render.yaml                 # Render ওয়ান-ক্লিক ব্লুপ্রিন্ট
└── README.md
```

---

## লোকাল সেটআপ নির্দেশিকা

### ১. ব্যাকএন্ড (`FastAPI`)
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
টেস্ট চালানোর জন্য:
```bash
pytest -v
```

### ২. ফ্রন্টএন্ড (`Next.js`)
```bash
cd frontend
npm install
npm run dev
```
ব্রাউজারে খুলুন: `http://localhost:3000` (উইন্ডোজে এক ক্লিকে চালাতে `scripts\start_local.ps1` ব্যবহার করুন)।

---

## ক্লাউড হোস্টিং (Vercel + Render / Koyeb)

1. **ফ্রন্টএন্ড (Vercel):** [https://bardhaman-parikrama-web.vercel.app/](https://bardhaman-parikrama-web.vercel.app/)
   - `Root Directory` = `frontend` সেট করে ডিপ্লয় করা হয়েছে।
   - Vercel Project Settings → Environment Variables-এ `INTERNAL_API_URL` হিসেবে আপনার লাইভ ব্যাকএন্ড URL (`https://bardhaman-puja-api.onrender.com` বা Koyeb URL) যোগ করে **Redeploy** করুন।
2. **ব্যাকএন্ড (Render বা Koyeb):**
   - `Root Directory` = `backend`, Build Command = `pip install -r requirements.txt`, Start Command = `bash render_start.sh`।
   - সম্পূর্ণ ধাপ জানতে দেখুন [RENDER_MANUAL_SETUP.md](render-deploy/RENDER_MANUAL_SETUP.md) এবং [render.yaml](render.yaml)।

---

## লাইসেন্স ও কৃতজ্ঞতা স্বীকার

- সোর্স কোড [MIT License](LICENSE)-এর অধীনে উন্মুক্ত।
- মানচিত্র ও সড়ক দূরত্ব: **OpenStreetMap / Nominatim / OSRM** এবং **Google Maps Platform**।
- ঐতিহ্যবাহী ছবি ও মাধ্যম: **Wikimedia Commons** (Creative Commons `CC BY` / `CC BY-SA` / Public Domain লাইসেন্স ও আলোকচিত্রীর সম্পূর্ণ স্বীকৃতিসহ)।
