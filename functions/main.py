"""
HONEST NOTE ON THIS MIGRATION: Supabase's built-in "Edge Functions" only run
Deno/TypeScript, not Python -- so these can't be deployed the same
one-command way (`firebase deploy`) the Firebase versions were. The Python
logic itself (the model, the routing logic, the alert rules) hasn't changed
and doesn't need to -- only how each function is triggered/hosted does:

  predict_risk.py         -- was a scheduled Cloud Function.
                              Now: a plain script, run on a schedule by
                              anything that can run Python on a timer --
                              a free-tier Render/Railway cron job, or a
                              GitHub Actions workflow with a `schedule` trigger,
                              both work fine for a hackathon demo.

  on_report_create.py     -- was a Firestore trigger.
                              Now: a small Flask HTTP endpoint, called by a
                              Supabase Database Webhook configured on the
                              `reports` table for INSERT events (Database ->
                              Webhooks in the Supabase dashboard). Needs to be
                              hosted somewhere reachable by a URL (same
                              free-tier host as above works).

  route_suggestion.py     -- was an HTTPS callable Cloud Function.
                              Now: a Flask HTTP endpoint the driver app /
                              dashboard calls directly with fetch(), hosted
                              the same way.

This file just re-exports everything for a single entry point if you want
to run all three behind one small Flask app during the hackathon, rather
than three separate deployments.
"""

from predict_risk import run_predict_risk          # feature 3: AI disruption prediction
from on_report_create import app as report_app      # features 2, 6, 7 (Flask app)
from route_suggestion import app as route_app        # feature 4 (Flask app)

__all__ = ["run_predict_risk", "report_app", "route_app"]
