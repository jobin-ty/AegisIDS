// AegisIDS Flask Backend API Client
// Update API_BASE_URL to point to your Flask backend

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface FlowFeatures {
  protocol_type: string;
  service: string;
  flag: string;
  duration: number;
  src_bytes: number;
  dst_bytes: number;
  count: number;
  srv_count: number;
  same_srv_rate: number;
  diff_srv_rate: number;
  [key: string]: string | number; // allow extra features
}

export interface PredictionResult {
  is_attack: boolean;
  probability: number;
  attack_type: string;
  confidence: number;
}

export interface DetectionLog {
  time: string;
  level: string;
  ip: string;
  threshold: number;
  is_attack: boolean;
  prob: number;
  type: string;
}

/**
 * Send flow features to Flask backend for prediction
 * 
 * Flask endpoint expected:
 *   POST /predict
 *   Content-Type: application/json
 *   Body: { features: {...}, threshold: 0.5 }
 *   Response: { is_attack: bool, probability: float, attack_type: str, confidence: float }
 */
export async function predictFlow(
  features: FlowFeatures,
  threshold: number
): Promise<PredictionResult> {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ features, threshold }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Prediction failed" }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
}

/**
 * Send raw JSON payload to Flask backend
 * 
 * Flask endpoint expected:
 *   POST /predict/raw
 *   Content-Type: application/json
 *   Body: { data: {...}, threshold: 0.5 }
 */
export async function predictRaw(
  rawJson: string,
  threshold: number
): Promise<PredictionResult> {
  const data = JSON.parse(rawJson);
  const response = await fetch(`${API_BASE_URL}/predict/raw`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data, threshold }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Prediction failed" }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
}

/**
 * Health check for Flask backend
 * 
 * Flask endpoint expected:
 *   GET /health
 *   Response: { status: "ok", model_loaded: true }
 */
export async function checkHealth(): Promise<{ status: string; model_loaded: boolean }> {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) throw new Error("Backend unreachable");
  return response.json();
}

/**
 * Fetch recent detection logs from backend (optional)
 * 
 * Flask endpoint expected:
 *   GET /detections?limit=50
 *   Response: DetectionLog[]
 */
export async function fetchDetections(limit = 50): Promise<DetectionLog[]> {
  const response = await fetch(`${API_BASE_URL}/detections?limit=${limit}`);
  if (!response.ok) throw new Error("Failed to fetch detections");
  return response.json();
}
