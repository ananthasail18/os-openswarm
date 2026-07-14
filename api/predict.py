import json
import os
import joblib
import numpy as np
from http.server import BaseHTTPRequestHandler

# Load models at module level for Vercel warm starts
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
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
    print(f"Error loading ML models: {e}")

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data)
            
            if not scaler:
                raise Exception("Models failed to load on server start.")
            
            # Map frontend data to the exact 11 features expected by the scaler
            features = [
                float(data.get('interaction_count', 0)),
                float(data.get('reflection_time_avg', 0)),
                float(data.get('time_visual_content', 0)),
                float(data.get('time_text_content', 0)),
                float(data.get('quiz_score_visual', 0)),
                float(data.get('quiz_score_text', 0)),
                float(data.get('content_revisit_rate', 0)),
                float(data.get('avg_session_length', 0)),
                float(data.get('navigation_jump_count', 0)),
                float(data.get('visual_text_ratio', 0)),
                float(data.get('theory_practice_ratio', 0))
            ]
            
            X = np.array([features])
            X_scaled = scaler.transform(X)
            
            predictions = {}
            for dim in dimensions:
                pred_encoded = models[dim].predict(X_scaled)
                pred_label = encoders[dim].inverse_transform(pred_encoded)[0]
                predictions[dim] = pred_label
                
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({'status': 'success', 'learning_profile': predictions}).encode('utf-8'))
            
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({'status': 'error', 'message': str(e)}).encode('utf-8'))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
