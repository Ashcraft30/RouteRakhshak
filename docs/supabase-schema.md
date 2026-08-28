# Supabase data model

The authoritative version is `supabase_schema.sql` (run it once in the SQL
Editor to set everything up); this is a readable reference of the same
tables, replacing the old `firestore-schema.md`.

## trips
| column | type | notes |
|---|---|---|
| id | uuid | primary key |
| driver_id | uuid | references auth.users |
| vehicle_number | text | e.g. "AS-01-4521" |
| cargo_type | text | e.g. "Medical supplies" |
| status | text | idle / in_transit / completed |
| started_at | timestamptz | |

## gps_pings  (was trips/{id}/gpsPings subcollection)
| column | type | notes |
|---|---|---|
| trip_id | uuid | references trips |
| lat, lng | double precision | |
| timestamp | timestamptz | written client-side, via the offline queue if the device is offline |

## checkpoints  (was trips/{id}/checkpoints subcollection)
| column | type | notes |
|---|---|---|
| trip_id | uuid | references trips |
| segment_id | text | which segment this checkpoint closes out |
| lat, lng | double precision | |
| timestamp | timestamptz | |

## reports
| column | type | notes |
|---|---|---|
| trip_id | uuid | references trips |
| segment_id | text | which segment the hazard is on |
| hazard_type | text | Pothole / Landslide / Flood / Blocked |
| note | text | optional free text |
| photo_url | text | Supabase Storage public URL |
| lat, lng | double precision | |
| timestamp | timestamptz | |

## route_segments
| column | type | notes |
|---|---|---|
| id | text | primary key, e.g. "tezpur-bomdila" |
| name | text | e.g. "Tezpur–Bomdila" |
| status | text | open / risk / blocked |
| blocked_reason | text | set when status == blocked |
| path | geography(LineString) | PostGIS geometry; read via the `route_segments_geojson` view from the client |
| last_rainfall_mm | double precision | written by predict_risk.py |
| risk_confidence | double precision | model's predict_proba output |
| last_updated | timestamptz | |

## alerts
| column | type | notes |
|---|---|---|
| text | text | human-readable alert (Groq-generated or field-report-triggered) |
| level | text | info / warning / danger |
| segment_id | text | references route_segments |
| source | text | "model_prediction" or "field_report" |
| timestamp | timestamptz | |

## segment_history
| column | type | notes |
|---|---|---|
| segment_id | text | primary key, references route_segments |
| count | integer | running count of past disruptions, fed into the ML model as a feature |

## profiles  (was users/{uid})
| column | type | notes |
|---|---|---|
| id | uuid | primary key, references auth.users |
| role | text | driver / officer / admin |
| name | text | |
| phone | text | |

## push_subscriptions  (new — replaces FCM topic subscription)
| column | type | notes |
|---|---|---|
| user_id | uuid | references auth.users |
| expo_token | text | device push token, used by on_report_create.py |
