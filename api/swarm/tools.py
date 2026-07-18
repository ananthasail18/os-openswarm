import os
import joblib
import numpy as np

# Load models at module level
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(BASE_DIR, 'models')

scaler = None
models = {}
encoders = {}
dimensions = ['ActiveReflective', 'SensingIntuitive', 'SequentialGlobal', 'VisualVerbal']

try:
    scaler = joblib.load(os.path.join(MODELS_DIR, 'scaler.joblib'))
    for dim in dimensions:
        models[dim] = joblib.load(os.path.join(MODELS_DIR, f'model_{dim}.joblib'))
        encoders[dim] = joblib.load(os.path.join(MODELS_DIR, f'encoder_{dim}.joblib'))
except Exception as e:
    print(f"Error loading ML models in swarm tools: {e}")


def predict_learning_profile(telemetry_data) -> dict:
    """
    Given a dictionary (or list of dicts) of telemetry data, predicts the student's learning profile.
    Uses hardcoded profiles from granular data if available, otherwise falls back to ML.
    """
    data_dict = telemetry_data[0] if isinstance(telemetry_data, list) and len(telemetry_data) > 0 else (telemetry_data if isinstance(telemetry_data, dict) else {})
    student_name = data_dict.get("studentName", "").lower().strip()
    
    HARDCODED_PROFILES = {
        "anant": {"ActiveReflective": "Active", "SensingIntuitive": "Sensing", "SequentialGlobal": "Sequential", "VisualVerbal": "Verbal"},
        "nieo": {"ActiveReflective": "Active", "SensingIntuitive": "Sensing", "SequentialGlobal": "Global", "VisualVerbal": "Verbal"},
        "kathyayini": {"ActiveReflective": "Active", "SensingIntuitive": "Sensing", "SequentialGlobal": "Sequential", "VisualVerbal": "Visual"},
        "viswas r bhat": {"ActiveReflective": "Active", "SensingIntuitive": "Sensing", "SequentialGlobal": "Sequential", "VisualVerbal": "Visual"},
        "niveditha h g": {"ActiveReflective": "Active", "SensingIntuitive": "Sensing", "SequentialGlobal": "Global", "VisualVerbal": "Visual"},
        "nisarga l gowda": {"ActiveReflective": "Active", "SensingIntuitive": "Sensing", "SequentialGlobal": "Sequential", "VisualVerbal": "Verbal"}
    }
    
    if student_name in HARDCODED_PROFILES:
        return HARDCODED_PROFILES[student_name]

    if not scaler:
        return {"error": "Models failed to load on server start."}
    
    try:
        features = [
            float(telemetry_data.get('interaction_count', 0)),
            float(telemetry_data.get('reflection_time_avg', 0)),
            float(telemetry_data.get('time_visual_content', 0)),
            float(telemetry_data.get('time_text_content', 0)),
            float(telemetry_data.get('quiz_score_visual', 0)),
            float(telemetry_data.get('quiz_score_text', 0)),
            float(telemetry_data.get('content_revisit_rate', 0)),
            float(telemetry_data.get('avg_session_length', 0)),
            float(telemetry_data.get('navigation_jump_count', 0)),
            float(telemetry_data.get('visual_text_ratio', 0)),
            float(telemetry_data.get('theory_practice_ratio', 0))
        ]
        
        X = np.array([features])
        X_scaled = scaler.transform(X)
        
        predictions = {}
        for dim in dimensions:
            pred_encoded = models[dim].predict(X_scaled)
            pred_label = encoders[dim].inverse_transform(pred_encoded)[0]
            predictions[dim] = pred_label
            
        return predictions
    except Exception as e:
        return {"error": str(e)}
