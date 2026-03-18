# app.py
"""
Flask API for Network Intrusion Detection System (NIDS)

Endpoints:
- GET  /health   → check if service is running
- POST /predict  → run NIDS inference on JSON input
"""

from flask import render_template
import requests

import sys
from pathlib import Path

import logging
from logging.handlers import RotatingFileHandler
from datetime import datetime

from collections import deque

import time

import json

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

from flask import Flask, request, jsonify
from ml.infer import infer_single

from flask_cors import CORS

app = Flask(__name__)

CORS(app, resources={r"/*": {"origins": "*"}})

# -------------------------
# Logging configuration
# -------------------------
LOG_DIR = BASE_DIR / "logs"
LOG_DIR.mkdir(exist_ok=True)

log_file = LOG_DIR / "nids_requests.log"

handler = RotatingFileHandler(
    log_file,
    maxBytes=1_000_000,  # 1 MB
    backupCount=5
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
    handlers=[handler]
)

logger = logging.getLogger("NIDS")

def read_recent_logs(n=10):
    log_file = BASE_DIR / "logs" / "nids_requests.log"
    if not log_file.exists():
        return []

    entries = deque(maxlen=n)
    with open(log_file, "r") as f:
        for line in f:
            if "is_attack" in line:
                entries.append(line.strip())

    return list(entries)

# -------------------------
# Health check
# -------------------------
@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "message": "NIDS API is running"
    })

# -------------------------
# Prediction endpoint
# -------------------------
@app.route("/predict", methods=["POST"])
def predict():
    if not request.is_json:
        return jsonify({"error": "Request must be JSON"}), 400

    data = request.get_json()

    # Extract correctly
    features = data.get("features", {})
    threshold = data.get("threshold", 0.5)

    # Validate threshold
    if not isinstance(threshold, (int, float)) or not (0.0 < threshold < 1.0):
        return jsonify({
            "error": "Invalid threshold",
            "details": "Threshold must be between 0 and 1"
        }), 400

    client_ip = request.remote_addr

    try:
        result = infer_single(features, threshold=threshold)

        # Logging (unchanged)
        logger.info(
            f"IP={client_ip} | "
            f"threshold={threshold:.2f} | "
            f"is_attack={result['is_attack']} | "
            f"prob={result['attack_probability']:.4f} | "
            f"type={result['attack_type']}"
        )

        # ✅ FIX: Return correct format for frontend
        probability = result.get("attack_probability", 0.0)

        return jsonify({
            "is_attack": result.get("is_attack", False),
            "probability": probability,  # 🔥 renamed
            "attack_type": result.get("attack_type", "unknown"),
            "confidence": abs(probability - 0.5) * 2  # 0–1 scale
        })

    except Exception as e:
        return jsonify({
            "error": "Inference failed",
            "details": str(e)
        }), 500


@app.route("/dashboard", methods=["GET", "POST"])
def ui():
    result = None
    error = None
    form_data = {}
    input_mode = "form"
    scenario = ""
    raw_json = ""



    if request.method == "POST":
        try:
            # -------------------------
            # 1️⃣ Read common inputs
            # -------------------------
            threshold = float(request.form.get("threshold", 0.5))
            input_mode = request.form.get("input_mode", "form")
            scenario = request.form.get("scenario", "")

            # -------------------------
            # 2️⃣ RAW JSON MODE
            # -------------------------
            if input_mode == "json":
                raw_json = request.form.get("json_input", "").strip()
                if not raw_json:
                    raise ValueError("JSON input is empty")

                import json
                sample = json.loads(raw_json)

            # -------------------------
            # 3️⃣ FORM / SCENARIO MODE
            # -------------------------
            else:
                # Scenario presets override manual input
                if scenario == "normal":
                    sample = {
                        "protocol_type": "tcp",
                        "service": "http",
                        "flag": "SF",
                        "src_bytes": 300,
                        "dst_bytes": 8000,
                        "count": 5,
                        "srv_count": 5,
                        "same_srv_rate": 1.0,
                        "diff_srv_rate": 0.0,
                    }

                elif scenario == "dos":
                    sample = {
                        "duration": 0,
                        "protocol_type": "tcp",
                        "service": "private",
                        "flag": "S0",
                        "src_bytes": 0,
                        "dst_bytes": 0,
                        "count": 123,
                        "srv_count": 6,
                        "same_srv_rate": 0.05,
                        "diff_srv_rate": 0.07
                    }


                elif scenario == "probe":
                    sample = {
                        "duration": 0,
                        "protocol_type": "icmp",
                        "service": "eco_i",
                        "flag": "SF",
                        "src_bytes": 18,
                        "dst_bytes": 0,
                        "count": 1,
                        "srv_count": 1,
                        "same_srv_rate": 1.0,
                        "diff_srv_rate": 0.0
                    }


                elif scenario == "bruteforce":
                    sample = {
                        "duration": 0,
                        "protocol_type": "tcp",
                        "service": "ftp_data",
                        "flag": "SF",
                        "src_bytes": 334,
                        "dst_bytes": 0,
                        "count": 2,
                        "srv_count": 2,
                        "same_srv_rate": 1.0,
                        "diff_srv_rate": 0.0,
                        "logged_in": 1
                    }


                # Manual form input
                else:
                    sample = {
                        "protocol_type": request.form.get("protocol_type"),
                        "service": request.form.get("service"),
                        "flag": request.form.get("flag"),
                        "duration": request.form.get("duration"),
                        "src_bytes": request.form.get("src_bytes"),
                        "dst_bytes": request.form.get("dst_bytes"),
                        "count": request.form.get("count"),
                        "srv_count": request.form.get("srv_count"),
                        "same_srv_rate": request.form.get("same_srv_rate"),
                        "diff_srv_rate": request.form.get("diff_srv_rate"),
                    }

            # -------------------------
            # 4️⃣ Run inference (ONLY here)
            # -------------------------
            response = requests.post(
                f"http://127.0.0.1:5000/predict?threshold={threshold}",
                json=sample,
                timeout=5
            )

            result = response.json()

            form_data = sample

        except Exception as e:
            error = str(e)

    logs = read_recent_logs()

    return render_template(
        "index.html",
        result=result,
        error=error,
        logs=logs,
        form_data=form_data,
        input_mode=input_mode,
        scenario=scenario,
        raw_json=request.form.get("json_input", "")
    )

@app.route("/")
def landing():
    return render_template("landing.html")




if __name__ == "__main__":
    # Debug=True only for development
    app.run(debug=True, threaded=True)

