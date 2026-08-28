"""
Trains a Decision Tree classifier to predict route disruption risk.

Why Decision Tree over Logistic Regression here: it gives you a human-readable
feature-importance breakdown you can screenshot straight into your pitch deck
("rainfall and landslide-proneness are the strongest predictors") -- judges
respond well to that kind of interpretability, and it's an honest, simple
model that matches a hackathon timeframe.
"""

import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, classification_report

FEATURES = [
    "rainfall_mm_24h",
    "landslide_prone",
    "slope_pct",
    "historical_disruptions",
    "season_monsoon",
]
LABEL = "at_risk"

df = pd.read_csv("training_data.csv")
X = df[FEATURES]
y = df[LABEL]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = DecisionTreeClassifier(max_depth=4, min_samples_leaf=20, random_state=42)
model.fit(X_train, y_train)

preds = model.predict(X_test)
acc = accuracy_score(y_test, preds)

print(f"Test accuracy: {acc:.1%}\n")
print("Classification report:")
print(classification_report(y_test, preds, target_names=["open/low-risk", "at-risk"]))

print("Feature importance (what the model actually learned to weigh):")
for feat, imp in sorted(zip(FEATURES, model.feature_importances_), key=lambda x: -x[1]):
    print(f"  {feat:<24} {imp:.3f}")

joblib.dump(model, "risk_model.pkl")
print("\nSaved trained model -> risk_model.pkl")
