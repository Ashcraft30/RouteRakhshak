"""
Generates a SYNTHETIC training dataset for the route disruption risk model.

IMPORTANT (say this in your pitch): this is sample/synthetic data standing in
for real historical disruption records. In production you'd replace this with
actual IMD rainfall logs + a logged history of past road closures per segment.
The pipeline (features -> model -> prediction) is real; only the training
data is simulated for the hackathon.

Features per row:
  rainfall_mm_24h     - rainfall in the last 24h at the segment (mm)
  landslide_prone     - 1 if the segment has known landslide-prone terrain, else 0
  slope_pct           - average road slope/gradient (%)
  historical_disruptions - number of times this segment has been disrupted in the past year
  season_monsoon      - 1 if currently monsoon season (Jun-Sep), else 0

Label:
  at_risk  - 1 if the segment should be flagged at-risk / high-risk, else 0
             (label is generated from a hidden ground-truth rule + noise,
              simulating "what actually happened" historically)
"""

import numpy as np
import pandas as pd

np.random.seed(42)
N = 1200

rainfall = np.round(np.random.exponential(scale=25, size=N), 1)
rainfall = np.clip(rainfall, 0, 300)

landslide_prone = np.random.binomial(1, 0.35, size=N)
slope_pct = np.round(np.random.normal(loc=8, scale=4, size=N), 1)
slope_pct = np.clip(slope_pct, 0, 25)

historical_disruptions = np.random.poisson(lam=1.2, size=N)
season_monsoon = np.random.binomial(1, 0.4, size=N)

# Hidden ground-truth rule (what we're asking the model to learn),
# plus random noise so it isn't a trivial 100%-accuracy toy problem.
risk_score = (
    0.035 * rainfall
    + 1.6 * landslide_prone
    + 0.12 * slope_pct
    + 0.5 * historical_disruptions
    + 0.9 * season_monsoon
    + np.random.normal(0, 1.5, size=N)
)
at_risk = (risk_score > np.percentile(risk_score, 65)).astype(int)

df = pd.DataFrame({
    "rainfall_mm_24h": rainfall,
    "landslide_prone": landslide_prone,
    "slope_pct": slope_pct,
    "historical_disruptions": historical_disruptions,
    "season_monsoon": season_monsoon,
    "at_risk": at_risk,
})

df.to_csv("training_data.csv", index=False)
print(f"Generated {len(df)} rows -> training_data.csv")
print(f"At-risk rate: {df['at_risk'].mean():.1%}")
