"""
Small Flask app (formerly an HTTPS callable Cloud Function).

Covers PS feature #4: AI alternate-route recommendation.

Honest framing for your pitch: the "intelligence" here is Google's routing
algorithm (via the Directions API), not a model your team trained. That's a
legitimate and normal thing to build on top of -- just don't describe this
specific piece as your own AI. Your own model is the disruption predictor in
predict_risk.py; this endpoint's job is simpler: given a start, an end, and
a list of currently-blocked segments, ask Google for alternatives and return
the first one that avoids the blocked segment's coordinates.

The driver app / dashboard call this the same way they'd have called the
Firebase callable function -- POST a JSON body, get JSON back -- just at a
plain HTTPS URL now (wherever you host this) instead of through the Firebase
SDK's callable wrapper.
"""

from flask import Flask, request, jsonify
import requests
from supabase import create_client

SUPABASE_URL = "https://dhbvxlmrktkfhyxlwlzn.supabase.co"
SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRoYnZ4bG1ya3RrZmh5eGx3bHpuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NzkxNDI5OSwiZXhwIjoyMTAzNDkwMjk5fQ.dqlU9qBsXdL5XqJSyvQ5xymaTRx9tDu2mc0rktY6h2M"
supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

DIRECTIONS_API_KEY = "AIzaSyCFLfZ7rg02wrNIKtlWYEFnD2FTdeXV0ds"
BLOCK_RADIUS_METERS = 5000  # treat a route as "passes through" a blocked point
                            # if any step comes within this distance of it

app = Flask(__name__)


def _haversine_m(lat1, lng1, lat2, lng2):
    from math import radians, sin, cos, sqrt, atan2
    R = 6371000
    dlat, dlng = radians(lat2 - lat1), radians(lng2 - lng1)
    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng / 2) ** 2
    return 2 * R * atan2(sqrt(a), sqrt(1 - a))


def _route_hits_blocked_point(route: dict, blocked_lat: float, blocked_lng: float) -> bool:
    for leg in route.get("legs", []):
        for step in leg.get("steps", []):
            loc = step.get("start_location", {})
            if _haversine_m(loc.get("lat", 0), loc.get("lng", 0), blocked_lat, blocked_lng) < BLOCK_RADIUS_METERS:
                return True
    return False


@app.route("/suggest-alternate-route", methods=["POST"])
def suggest_alternate_route():
    body = request.get_json(force=True)
    origin = body["origin"]        # {"lat": .., "lng": ..}
    destination = body["destination"]

    blocked_resp = (
        supabase.table("route_segments")
        .select("lat,lng")
        .eq("status", "blocked")
        .execute()
    )
    blocked_points = [
        (row["lat"], row["lng"])
        for row in (blocked_resp.data or [])
        if row.get("lat") is not None and row.get("lng") is not None
    ]

    resp = requests.get(
        "https://maps.googleapis.com/maps/api/directions/json",
        params={
            "origin": f"{origin['lat']},{origin['lng']}",
            "destination": f"{destination['lat']},{destination['lng']}",
            "alternatives": "true",
            "key": DIRECTIONS_API_KEY,
        },
        timeout=10,
    )
    resp.raise_for_status()
    routes = resp.json().get("routes", [])

    for route in routes:
        if not any(_route_hits_blocked_point(route, lat, lng) for lat, lng in blocked_points):
            return jsonify({
                "found_clear_route": True,
                "summary": route.get("summary", ""),
                "distance": route["legs"][0]["distance"]["text"],
                "duration": route["legs"][0]["duration"]["text"],
                "polyline": route["overview_polyline"]["points"],
            })

    # No alternative avoids every blocked point -- return the shortest one
    # anyway, flagged, so the driver/dashboard knows to proceed with caution.
    if routes:
        route = routes[0]
        return jsonify({
            "found_clear_route": False,
            "summary": route.get("summary", ""),
            "distance": route["legs"][0]["distance"]["text"],
            "duration": route["legs"][0]["duration"]["text"],
            "polyline": route["overview_polyline"]["points"],
            "warning": "No route avoids all currently-blocked segments.",
        })

    return jsonify({"found_clear_route": False, "error": "No routes returned by Directions API."})


if __name__ == "__main__":
    app.run(port=8082)
