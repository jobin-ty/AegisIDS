# ml/eval_binary_test.py
"""
Evaluate the saved binary detector on the true test set (KDDTest+.txt)
"""

import joblib
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
from pathlib import Path
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, RocCurveDisplay

from preprocess import load_nsl_kdd

BASE_DIR = Path(__file__).resolve().parent.parent

TEST_PATH = BASE_DIR / "dataset" / "KDDTest+.txt"
MODEL_PATH = BASE_DIR / "models" / "binary_detector.pkl"
PLOT_DIR = BASE_DIR / "models" / "plots"
PLOT_DIR.mkdir(parents=True, exist_ok=True)

# Load model
binary_pipeline = joblib.load(MODEL_PATH)

# Load test set
_, test_df = load_nsl_kdd(str(BASE_DIR / "dataset" / "KDDTrain+.txt"),
                          str(TEST_PATH))

X_test = test_df.drop(columns=["label"])
y_raw = test_df["label"]
y_binary = (y_raw != "normal").astype(int)

# Predict
y_pred = binary_pipeline.predict(X_test)
y_proba = binary_pipeline.predict_proba(X_test)[:, 1]

# Report
print("\n=== Binary Evaluation on KDDTest+.txt ===\n")
print(classification_report(y_binary, y_pred, digits=4))
print("ROC AUC:", roc_auc_score(y_binary, y_proba))

# Confusion matrix
cm = confusion_matrix(y_binary, y_pred)
plt.figure(figsize=(5,4))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
plt.title("Binary Confusion Matrix (KDDTest+)")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.savefig(PLOT_DIR / "binary_confusion_matrix_test.png")
plt.close()

# ROC curve
RocCurveDisplay.from_predictions(y_binary, y_proba)
plt.title("ROC Curve (KDDTest+)")
plt.savefig(PLOT_DIR / "binary_roc_test.png")
plt.close()

print("\nSaved evaluation plots to:", PLOT_DIR)
