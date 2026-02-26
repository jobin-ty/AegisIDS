# ml/infer.py
"""
Central inference utility for NIDS.

Flow:
1) Binary classifier decides: normal vs attack
2) If attack → multiclass classifier predicts attack category
"""

from pathlib import Path
import joblib
import pandas as pd

# --------------------------------------------------
# Load models ONCE (important for Flask performance)
# --------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent.parent

BINARY_MODEL_PATH = BASE_DIR / "models" / "binary_detector.pkl"
MULTICLASS_MODEL_PATH = BASE_DIR / "models" / "multiclass_detector.pkl"

binary_model = joblib.load(BINARY_MODEL_PATH)
multiclass_model = joblib.load(MULTICLASS_MODEL_PATH)

# -------------------------
# Feature schema
# -------------------------

CATEGORICAL_COLS = {
    "protocol_type": "tcp",
    "service": "http",
    "flag": "SF"
}

NUMERIC_COLS = {
    "duration": 0,
    "src_bytes": 0,
    "dst_bytes": 0,
    "land": 0,
    "wrong_fragment": 0,
    "urgent": 0,
    "hot": 0,
    "num_failed_logins": 0,
    "logged_in": 0,
    "num_compromised": 0,
    "root_shell": 0,
    "su_attempted": 0,
    "num_root": 0,
    "num_file_creations": 0,
    "num_shells": 0,
    "num_access_files": 0,
    "num_outbound_cmds": 0,
    "is_host_login": 0,
    "is_guest_login": 0,
    "count": 0,
    "srv_count": 0,
    "serror_rate": 0.0,
    "srv_serror_rate": 0.0,
    "rerror_rate": 0.0,
    "srv_rerror_rate": 0.0,
    "same_srv_rate": 0.0,
    "diff_srv_rate": 0.0,
    "srv_diff_host_rate": 0.0,
    "dst_host_count": 0,
    "dst_host_srv_count": 0,
    "dst_host_same_srv_rate": 0.0,
    "dst_host_diff_srv_rate": 0.0,
    "dst_host_same_src_port_rate": 0.0,
    "dst_host_srv_diff_host_rate": 0.0,
    "dst_host_serror_rate": 0.0,
    "dst_host_srv_serror_rate": 0.0,
    "dst_host_rerror_rate": 0.0,
    "dst_host_srv_rerror_rate": 0.0
}

def validate_and_prepare(sample: dict) -> dict:
    """
    Lenient validation:
    - Fill missing fields with safe defaults
    - Coerce numeric values
    - Validate categorical fields
    """

    validated = {}

    # Handle categorical fields
    for col, default in CATEGORICAL_COLS.items():
        value = sample.get(col, default)
        if not isinstance(value, str):
            raise ValueError(f"Field '{col}' must be a string")
        validated[col] = value

    # Handle numeric fields
    for col, default in NUMERIC_COLS.items():
        value = sample.get(col, default)
        try:
            validated[col] = float(value)
        except (TypeError, ValueError):
            raise ValueError(f"Field '{col}' must be numeric")

    return validated

# --------------------------------------------------
# Inference function
# --------------------------------------------------
def infer_single(sample: dict, threshold: float = 0.3) -> dict:
    """
    Run NIDS inference on a single sample.

    Parameters:
    - sample (dict): one network record (feature_name -> value)
    - threshold (float): probability threshold for attack detection

    Returns:
    - dict with detection + classification result
    """
    # Validate and normalize input
    clean_sample = validate_and_prepare(sample)

    # Convert input dict → DataFrame (1 row)
    X = pd.DataFrame([clean_sample])

    # ---- Binary prediction ----
    attack_prob = float(binary_model.predict_proba(X)[0][1])
    is_attack = attack_prob >= threshold

    result = {
        "is_attack": bool(is_attack),
        "attack_probability": round(attack_prob, 2),
        "attack_type": "normal",
        "attack_type_confidence": None
    }

    # ---- Multiclass prediction (GATED & FIXED) ----
    if is_attack:
        class_probs = multiclass_model.predict_proba(X)[0]

        # Get best class & confidence
        class_index = class_probs.argmax()
        attack_class = multiclass_model.classes_[class_index]
        confidence = float(class_probs[class_index])

        # ---- GATING LOGIC ----
        if attack_class != "normal" and confidence >= 0.30:
            result["attack_type"] = attack_class
            result["attack_type_confidence"] = round(confidence, 2)
        else:
            result["attack_type"] = "unknown"
            result["attack_type_confidence"] = None


    return result
