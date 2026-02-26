from pathlib import Path
import joblib

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "multiclass_detector.pkl"

model = joblib.load(MODEL_PATH)

print("Multiclass classes:")
print(model.classes_)

