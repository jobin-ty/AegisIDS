# ml/train_multiclass.py
"""
Train a multiclass RandomForest classifier for:
normal, DoS, Probe, R2L, U2R, Other
"""

import os
from pathlib import Path
import joblib
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix

from preprocess import load_nsl_kdd, map_attack_category, build_preprocessor

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
TRAIN_PATH = BASE_DIR / "dataset" / "KDDTrain+.txt"
TEST_PATH = BASE_DIR / "dataset" / "KDDTest+.txt"
MODEL_OUT = BASE_DIR / "models" / "multiclass_detector.pkl"
PLOT_DIR = BASE_DIR / "models" / "plots"

PLOT_DIR.mkdir(parents=True, exist_ok=True)

# Load dataset
train_df, _ = load_nsl_kdd(str(TRAIN_PATH), str(TEST_PATH))

# Map labels to categories
y_raw = train_df["label"]
y_multi = y_raw.apply(map_attack_category)

# Drop the original columns
X = train_df.drop(columns=["label"])

# Categorical + numeric columns
categorical_cols = ["protocol_type", "service", "flag"]
numeric_cols = [c for c in X.columns if c not in categorical_cols]

# Drop NaNs caused by coercion
mask = X.isna().any(axis=1)
print("Rows dropped due to NaN:", mask.sum())
X = X[~mask]
y_multi = y_multi[~mask]

# Build pipeline
preprocessor = build_preprocessor(categorical_cols, numeric_cols)

from sklearn.pipeline import Pipeline
rf = RandomForestClassifier(n_estimators=200, n_jobs=-1, random_state=42)

pipeline = Pipeline([
    ("pre", preprocessor),
    ("clf", rf)
])

# Train/validation split
X_train, X_val, y_train, y_val = train_test_split(
    X, y_multi, test_size=0.2, random_state=42, stratify=y_multi
)

print("Training shape:", X_train.shape, "Validation shape:", X_val.shape)

# Train
pipeline.fit(X_train, y_train)

# Evaluate
y_pred = pipeline.predict(X_val)

print("\n=== Multiclass Classification Report ===\n")
print(classification_report(y_val, y_pred, digits=4))

# Confusion matrix
labels = sorted(list(set(y_val)))
cm = confusion_matrix(y_val, y_pred, labels=labels)

plt.figure(figsize=(8, 6))
sns.heatmap(cm, annot=True, fmt='d', xticklabels=labels,
            yticklabels=labels, cmap='Blues')
plt.title("Multiclass Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.tight_layout()
plt.savefig(PLOT_DIR / "multiclass_confusion_matrix.png")
plt.close()

# Save model
joblib.dump(pipeline, MODEL_OUT)
print(f"\nSaved multiclass detector to {MODEL_OUT}")
