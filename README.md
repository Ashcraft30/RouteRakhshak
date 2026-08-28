# RouteRaksha — full project structure (Supabase edition)

Migrated from Firebase to Supabase. If you're comparing against an earlier
version of this project, the short version of what changed:

- Firestore → Supabase Postgres + PostGIS (real geospatial queries now
  possible: "nearest blocked segment," radius search, spatial indexing).
- Firebase Auth → Supabase Auth (custom claims → a `profiles` table with RLS).
- Firebase Storage → Supabase Storage (`report-photos` bucket).
- Firestore's automatic offline write queue → a hand-built local queue
  (`driver-app/src/services/offlineQueue.js`). This is the one real cost of
  the switch: Supabase's client doesn't queue offline writes for you, so
  this project does it manually with AsyncStorage + NetInfo.
- Firebase Cloud Functions (Python, `firebase deploy`) → plain Python
  scripts/Flask apps, since Supabase Edge Functions only run Deno/TypeScript.
  `predict_risk.py` runs on a schedule (cron/GitHub Actions);
  `on_report_create.py` and `route_suggestion.py` run as small Flask apps,
  triggered by a Supabase Database Webhook and direct HTTP calls respectively.
- `firestore.rules` → `docs/supabase_schema.sql` (Postgres RLS policies,
  defined alongside the tables themselves).

```
routeraksha/
├── docs/
│   ├── supabase_schema.sql          (run this once — tables + RLS + storage)
│   └── supabase-schema.md           (readable reference of the same tables)
├── driver-app/                          (React Native / Expo)
│   └── src/
│       ├── screens/
│       │   └── HazardReportScreen.js
│       └── services/
│           ├── supabase.js
│           ├── offlineQueue.js      (NEW — replaces Firestore's built-in offline persistence)
│           └── gpsTracker.js
├── dashboard/                           (React web)
│   └── src/
│       ├── components/
│       │   ├── RouteMap.jsx
│       │   └── AlertsFeed.jsx
│       └── services/
│           └── supabase.js
├── functions/                           (plain Python — no single deploy command; see docs/supabase-schema.md and the note in main.py for hosting)
│   ├── main.py
│   ├── predict_risk.py
│   ├── on_report_create.py
│   ├── route_suggestion.py
│   ├── risk_model.pkl
│   └── requirements.txt
└── ml/                                  (offline — trains the model that
    ├── generate_data.py                  functions/predict_risk.py loads)
    ├── train_model.py
    ├── training_data.csv
    └── risk_model.pkl
```

## Every PS feature, mapped to exactly where it lives

| # | Feature | Implementation |
|---|---|---|
| 1 | GIS accessibility map | `dashboard/src/components/RouteMap.jsx` reading `route_segments_geojson` live via Supabase Realtime |
| 2 | Road/incident monitoring | `driver-app/.../HazardReportScreen.js` → `functions/on_report_create.py` |
| 3 | AI disruption prediction | `ml/train_model.py` (trains) + `functions/predict_risk.py` (serves, run on a schedule) |
| 4 | AI alternate-route recommendation | `functions/route_suggestion.py` (Google Directions API, avoids blocked segments) |
| 5 | GPS vehicle tracking | `driver-app/.../gpsTracker.js` → `offlineQueue.js` → `gps_pings` table |
| 6 | Intelligent alerts | `functions/predict_risk.py` + `on_report_create.py` insert into `alerts`; `dashboard/.../AlertsFeed.jsx` displays live |
| 7 | Field reporting | `driver-app/.../HazardReportScreen.js` (photo + geotag + note) |
| 8 | Central dashboard | `dashboard/` app as a whole (`RouteMap` + `AlertsFeed` + stats you add) |
| 9 | Offline reporting | `driver-app/src/services/offlineQueue.js` — AsyncStorage queue + NetInfo reconnect listener, since Supabase has no built-in equivalent |

## Before this runs for real

Every file with `REPLACE_WITH_YOUR_...` needs a real key/config:
- `driver-app/src/services/supabase.js` and `dashboard/src/services/supabase.js` — your Supabase project URL + anon key (Project Settings → API)
- `functions/*.py` — your Supabase project URL + **service role** key (Project Settings → API — keep this one server-side only, it bypasses RLS)
- `functions/predict_risk.py` — OpenWeatherMap key + Groq key (free, console.groq.com/keys)
- `functions/route_suggestion.py` — Google Maps Directions API key

Also run `docs/supabase_schema.sql` once in the Supabase SQL Editor before
anything else — it creates every table, enables PostGIS, sets up RLS
policies, and creates the `report-photos` storage bucket.

Free-tier note: a Supabase project pauses after 7 days of no activity —
one click in the dashboard to resume. Worth logging in the day before your
demo just to be safe.

## What's a real working starting point vs. what needs finishing

**Fully functional as-is:** the ML pipeline (`ml/`) — already trained, 76.2% test accuracy on the bundled synthetic dataset.

**Real logic, needs your Supabase project wired in + a small host for the Python scripts:** all three functions and the schema/RLS.

**Skeleton showing the right pattern, needs UI polish:** `HazardReportScreen.js`, `RouteMap.jsx`, `AlertsFeed.jsx` — the Supabase read/write logic is real and correct, but styling, navigation, and error states are yours to add.

**New in this migration, worth testing explicitly before your demo:** `offlineQueue.js` — put the driver app in airplane mode, submit a report, confirm it says "saved," then reconnect and confirm it actually appears in the dashboard. This is the piece Firebase used to give you for free.

**Not included, you'll still need to build:** login/auth screens, the trip-start/checkpoint UI flow (logic is in `gpsTracker.js`, the screen around it isn't), `StatsCards` component for the dashboard, `package.json`/dependency setup for both apps, and hosting for the three Python functions.
