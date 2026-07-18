import os
import sys

# Load environment variables manually from .env file before importing agents
env_path = os.path.join(os.path.dirname(__file__), '.env')
if os.path.exists(env_path):
    try:
        with open(env_path, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    os.environ[key.strip()] = value.strip().strip('"').strip("'")
    except Exception as e:
        print(f"Error loading .env file: {e}")

import tempfile
import pdfplumber
import csv
from flask import Flask, request, jsonify
from flask_cors import CORS

sys.path.append(os.path.join(os.path.dirname(__file__), 'api'))
from swarm.orchestrator import run_adaptive_session
from swarm.agents import run_evaluator_agent

app = Flask(__name__)
CORS(app)

def extract_text_from_pdf(file_path):
    text = ""
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
    except Exception as e:
        pass
    return text

@app.route('/api/upload_pdf', methods=['POST'])
def upload_pdf():
    if 'file' not in request.files:
        return jsonify({'status': 'error', 'message': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'status': 'error', 'message': 'No selected file'}), 400
    if file:
        temp_pdf = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf")
        temp_pdf_path = temp_pdf.name
        temp_pdf.close() # Close to allow file.save to write to it on Windows
        
        file.save(temp_pdf_path)
            
        extracted_text = extract_text_from_pdf(temp_pdf_path)
        os.remove(temp_pdf_path)
        
        return jsonify({'status': 'success', 'text': extracted_text})

@app.route('/api/swarm', methods=['POST'])
def swarm():
    try:
        data = request.json
        telemetry_data = data.get('telemetry', {})
        target_topic = data.get('target_topic', 'Virtual Memory')
        pdf_text = data.get('pdf_text', None)
        result = run_adaptive_session(telemetry_data, target_topic, pdf_text)
        return jsonify({'status': 'success', 'personalized_content': result})
    except Exception as e:
        import traceback
        err_msg = traceback.format_exc()
        return jsonify({'status': 'error', 'message': err_msg}), 500

@app.route('/api/telemetry', methods=['GET'])
def get_telemetry():
    student_name = request.args.get('studentName', '')
    if not student_name:
        return jsonify([])
    
    csv_path = os.path.join(os.path.dirname(__file__), 'os-telemetry-2026-07-18.csv')
    records = []
    try:
        with open(csv_path, mode='r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row.get('studentName', '').strip().lower() == student_name.strip().lower():
                    # Parse numerical fields
                    try:
                        row['preConfidence'] = int(row.get('preConfidence', 0))
                        row['postConfidence'] = int(row.get('postConfidence', 0))
                        row['difficultyRating'] = int(row.get('difficultyRating', 0))
                        row['quizScore'] = int(row.get('quizScore', 0))
                        row['timeSpentSeconds'] = int(row.get('timeSpentSeconds', 0))
                    except ValueError:
                        pass
                    # Map topicTitle to topicId (simple lower case and replace spaces)
                    row['topicId'] = row.get('topicTitle', '').lower().replace(' ', '_')
                    records.append(row)
    except Exception as e:
        pass
    return jsonify(records)

@app.route('/api/profile', methods=['POST'])
def generate_profile():
    telemetry_data = request.json.get('telemetry', [])
    try:
        # We pass the full array to evaluator to get a holistic view
        insights = run_evaluator_agent(telemetry_data)
        return jsonify({'status': 'success', 'profile': insights})
    except Exception as e:
        import traceback
        err_msg = traceback.format_exc()
        return jsonify({'status': 'error', 'message': err_msg}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8002, debug=True, use_reloader=False)
