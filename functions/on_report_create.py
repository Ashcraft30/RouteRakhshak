"""
Small Flask app (formerly a Firestore trigger Cloud Function).

Covers PS features:
  #2 Road/incident monitoring  -- a field report IS an incident observation
  #6 Intelligent alerts        -- writes the alert + triggers a push
  #7 Field reporting           -- this endpoint is what a report submission wires into

HOW THIS GETS CALLED NOW: Supabase has no Firestore-style "on document
created" trigger for application code. Instead, set up a Database Webhook
(Supabase dashboard -> Database -> Webhooks) on the `reports` table for the
INSERT event, pointing at this endpoint's URL (wherever you host this Flask
app -- Render/Railway free tier is fine for a hackathon). Supabase POSTs the
new row as JSON the moment a report insert lands -- including one that was
sitting in a driver's offline queue and just synced -- so the timing
behaves exactly like the old Firestore trigger.

Push notifications: Firebase Cloud Messaging (`messaging.send`) was
Firebase-specific and has no direct Supabase equivalent. This version calls
Expo's push notification service instead, which works from any backend and
is what the driver/dashboard apps (Expo-based) would already be registered
with. Swap in OneSignal or another provider if you're not using Expo.
"""

from flask import Flask, request, jsonify
import requests
from supabase import create_client

SUPABASE_URL = "https://dhbvxlmrktkfhyxlwlzn.supabase.co"
SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRoYnZ4bG1ya3RrZmh5eGx3bHpuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NzkxNDI5OSwiZXhwIjoyMTAzNDkwMjk5fQ.dqlU9qBsXdL5XqJSyvQ5xymaTRx9tDu2mc0rktY6h2M"
supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

# Set this to a Supabase table/column holding subscribed device push tokens,
# or replace this whole function with your chosen push provider's call.
EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send"

SEVERE_TYPES = {"Landslide", "Flood", "Blocked"}

app = Flask(__name__)


def now_iso() -> str:
    from datetime import datetime, timezone
    return datetime.now(timezone.utc).isoformat()


def send_push_to_subscribers(alert_text: str) -> None:
    tokens_resp = supabase.table("push_subscriptions").select("expo_token").execute()
    tokens = [row["expo_token"] for row in (tokens_resp.data or []) if row.get("expo_token")]
    if not tokens:
        return
    try:
        requests.post(
            EXPO_PUSH_URL,
            json=[{"to": t, "title": "RouteRaksha alert", "body": alert_text} for t in tokens],
            timeout=5,
        )
    except Exception:
        # Push failing should never block the alert from being recorded.
        pass


@app.route("/on-report-create", methods=["POST"])
def on_report_create():
    payload = request.get_json(force=True)
    report = payload.get("record", {})  # Supabase webhook payload shape: {type, table, record, ...}

    hazard_type = report.get("hazard_type")
    segment_id = report.get("segment_id")
    report_id = report.get("id")

    if not segment_id:
        return jsonify({"skipped": "malformed report, no segment_id"}), 200

    if hazard_type in SEVERE_TYPES:
        supabase.table("route_segments").update({
    "status": "blocked",
    "blocked_reason": hazard_type,
    "last_updated": now_iso(),
}).eq("id", segment_id).execute()
        alert_text = f"{hazard_type} reported on {segment_id} -- route marked blocked"
        level = "danger"
    else:
        # Minor hazard (e.g. Pothole) -- log it, don't escalate segment status.
        alert_text = f"{hazard_type} reported on {segment_id}"
        level = "info"

    supabase.table("alerts").insert({
        "text": alert_text,
        "level": level,
        "segment_id": segment_id,
        "source": "field_report",
        "report_id": report_id,
        "timestamp": now_iso(),
    }).execute()

    send_push_to_subscribers(alert_text)

    return jsonify({"ok": True}), 200


if __name__ == "__main__":
    app.run(port=8082)
