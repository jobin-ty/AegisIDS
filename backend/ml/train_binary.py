# ml/train_binary.py
"""
Binary Intrusion Detection Model
Task: normal (0) vs attack (1)

This script:
- Loads NSL-KDD dataset
- Applies preprocessing (categorical + numeric)
- Trains RandomForest binary classifier
- Evaluates on validation split
- Saves trained pipeline to models/binary_detector.pkl
"""

from pathlib import Path
import joblib
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    roc_auc_score,
    RocCurveDisplay
)

from preprocess import load_nsl_kdd, build_preprocessor

# --------------------------------------------------
# Paths (robust, independent of where script is run)
# --------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent.parent

TRAIN_PATH = BASE_DIR / "dataset" / "KDDTrain+.txt"
TEST_PATH  = BASE_DIR / "dataset" / "KDDTest+.txt"

MODEL_OUT = BASE_DIR / "models" / "binary_detector.pkl"
PLOT_DIR  = BASE_DIR / "models" / "plots"
PLOT_DIR.mkdir(parents=True, exist_ok=True)

# --------------------------------------------------
# Load dataset
# --------------------------------------------------
train_df, _ = load_nsl_kdd(str(TRAIN_PATH), str(TEST_PATH))

# Features and labels
X = train_df.drop(columns=["label"])
y_raw = train_df["label"]

# Binary labels: 1 = attack, 0 = normal
y_binary = (y_raw != "normal").astype(int)

# --------------------------------------------------
# Feature types
# --------------------------------------------------
categorical_cols = ["protocol_type", "service", "flag"]
numeric_cols = [c for c in X.columns if c not in categorical_cols]

# Drop rows with NaN values (from coercion)
nan_mask = X.isna().any(axis=1)
print("Rows dropped due to NaN:", nan_mask.sum())

X = X[~nan_mask]
y_binary = y_binary[~nan_mask]

# --------------------------------------------------
# Build pipeline
# --------------------------------------------------
preprocessor = build_preprocessor(categorical_cols, numeric_cols)

rf = RandomForestClassifier(
    n_estimators=200,
    n_jobs=-1,
    random_state=42
)

pipeline = Pipeline([
    ("preprocess", preprocessor),
    ("classifier", rf)
])

# --------------------------------------------------
# Train / validation split
# --------------------------------------------------
X_train, X_val, y_train, y_val = train_test_split(
    X,
    y_binary,
    test_size=0.2,
    random_state=42,
    stratify=y_binary
)

print("Training shape:", X_train.shape)
print("Validation shape:", X_val.shape)

# --------------------------------------------------
# Train model
# --------------------------------------------------
pipeline.fit(X_train, y_train)

# --------------------------------------------------
# Evaluation
# --------------------------------------------------
y_pred = pipeline.predict(X_val)
y_proba = pipeline.predict_proba(X_val)[:, 1]

print("\n=== Binary Classification Report (Validation) ===\n")
print(classification_report(y_val, y_pred, digits=4))
print("ROC AUC:", roc_auc_score(y_val, y_proba))

# Confusion matrix
cm = confusion_matrix(y_val, y_pred)
plt.figure(figsize=(5, 4))
sns.heatmap(cm, annot=True, fmt="d", cmap="Blues")
plt.title("Binary Confusion Matrix (Validation)")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.tight_layout()
plt.savefig(PLOT_DIR / "binary_confusion_matrix_val.png")
plt.close()

# ROC curve
RocCurveDisplay.from_predictions(y_val, y_proba)
plt.title("ROC Curve (Binary - Validation)")
plt.tight_layout()
plt.savefig(PLOT_DIR / "binary_roc_val.png")
plt.close()

# --------------------------------------------------
# Save model
# --------------------------------------------------
joblib.dump(pipeline, MODEL_OUT)
print(f"\n✅ Saved binary detector to: {MODEL_OUT}")
